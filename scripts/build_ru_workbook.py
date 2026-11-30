#!/usr/bin/env python3
"""Build the Russian workbook from the author's PDF text, keeping English ids."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = (ROOT / ".tmp-ru.txt").read_text(encoding="utf-8")
EN = json.loads((ROOT / "src/content/workbook.json").read_text(encoding="utf-8"))

HEADER = re.compile(r"^FROM SHADOW TO SELF")
BLOCK = re.compile(
    r"^(?:Блок \d+\.|(?:\d+)\.\s+(?:БЛОК |Паутина|Провокация|Слово |Эмоциональные|Тело|Деньги|Главная))"
)
EXERCISE = re.compile(r"^[-•]\s*Упражнение|^Упражнение\b")
STAGE = re.compile(r"^ЭТАП [IVX]+\.")
CLOSING = re.compile(r"^Итог ")


def unwrap(text: str) -> list[str]:
    lines = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line or HEADER.match(line):
            continue
        lines.append(line)
    paras: list[str] = []
    buf = ""

    def flush():
        nonlocal buf
        cleaned = re.sub(r"\s+", " ", buf).strip()
        if cleaned:
            paras.append(cleaned)
        buf = ""

    def structural(line: str) -> bool:
        return bool(STAGE.match(line) or BLOCK.match(line) or EXERCISE.match(line) or CLOSING.match(line))

    i = 0
    while i < len(lines):
        line = lines[i]
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        if structural(line):
            flush()
            buf = line
            incomplete = line[-1] not in ".!?…»" and not line.endswith("...")
            continues = nxt[:1].islower() or (not STAGE.match(line) and nxt.startswith(("«", "—", "-")))
            if nxt and not structural(nxt) and incomplete and continues and not STAGE.match(line):
                buf += " " + nxt
                i += 1
            flush()
            i += 1
            continue
        if not buf:
            buf = line
        else:
            buf += " " + line
        structural_next = bool(nxt) and structural(nxt)
        line_ends = line[-1] in ".!?…»" or line.endswith("...")
        if structural_next or (line_ends and len(line) < 78):
            flush()
        i += 1
    flush()
    deduped = []
    for para in paras:
        if deduped and deduped[-1] == para:
            continue
        deduped.append(para)
    return deduped


def is_field(line: str) -> bool:
    if len(line) > 140:
        return False
    if re.match(r"^(Разделите|Нарисуйте|Запишите|Выпишите|Напишите|Составьте|Продолжите|Заполните|Затем|После|Например|Не нужно|В каждом|Начните|В завершение|Ответьте|Определите|Сделайте|Представьте|Выберите|Для каждого|Сначала|Группа|Профессиональн|Социальн|Практическ|Личн|Знания|Навыки|Опыт|Контакты)", line):
        return False
    if len(line) < 90 and not re.search(r"[.!?…»]$", line):
        return True
    if line.endswith(("?", "...", "…", ":", ";")):
        return True
    if re.match(r"^(Что |Каки|Како|Где |Когда |Как |Сколько |Кто |Мне |На что|Назвать |Почувствовать |Сделать |Напомнить |Обратиться )", line):
        return True
    if line.endswith("...") or "которое" in line and line.endswith("."):
        return False
    return False


def soften(text: str) -> str:
    small = {"и", "в", "на", "с", "к", "о", "а", "но", "или", "от", "до", "по", "за", "из"}
    words = text.split(" ")

    def fix(word: str, index: int) -> str:
        bare = re.sub(r"[^0-9A-Za-zА-Яа-яЁё-]", "", word)
        if index > 0 and bare.lower() in small:
            return word.replace(bare, bare.lower(), 1)
        if bare.isupper() and len(bare) > 1:
            cased = bare.capitalize() if index == 0 else bare.lower()
            return word.replace(bare, cased, 1)
        return word

    return " ".join(fix(word, i) for i, word in enumerate(words))


def title_of(block_heading: str) -> str:
    title = re.sub(r"^Блок \d+\.\s*", "", block_heading)
    title = re.sub(r"^\d+\.\s*(?:БЛОК \d+\s*)?", "", title)
    title = re.sub(r"^\d+\s+", "", title).strip(" .")
    title = title.split(" «")[0].strip()
    return soften(title) if title else block_heading


FIELD_SPLIT = {
    "Позитивные моменты отношений Негативные моменты отношений": [
        "Позитивные моменты отношений",
        "Негативные моменты отношений",
    ],
    "Образ, в который я влюбилась: Поведение, с которым я столкнулась позднее:": [
        "Образ, в который я влюбилась",
        "Поведение, с которым я столкнулась позднее",
    ],
}


def exercise_parts(paragraphs: list[str]) -> tuple[str, list[str], list[str]]:
    if not paragraphs:
        return "Упражнение", [], []
    quoted = re.search(r"«([^»]+)»", paragraphs[0])
    title = paragraphs[0]
    while True:
        nxt = re.sub(r"^[-•]\s*", "", title)
        nxt = re.sub(r"^Упражнение\s*[0-9]*\s*\*?\s*", "", nxt).lstrip(":").strip(" .«»\"")
        if nxt == title:
            break
        title = nxt
    if quoted and (not title or len(title) > 70):
        title = quoted.group(1).strip()
    if not title:
        title = paragraphs[0]
    raw_title = paragraphs[0]
    if len(title) > 72:
        title = title[:64].rsplit(" ", 1)[0]
    title = title[:1].upper() + title[1:] if title else title
    prompts = []
    fields = []
    for para in paragraphs[1:]:
        pieces = FIELD_SPLIT.get(para, [para])
        for piece in pieces:
            if is_field(piece):
                fields.append(piece.rstrip(":"))
            else:
                prompts.append(piece)
    if raw_title not in prompts and len(paragraphs[0]) > 72:
        prompts.insert(0, re.sub(r"^[-•]\s*", "", paragraphs[0]))
    return title, prompts, fields


def split_stage(paragraphs: list[str]):
    intro, blocks, closing = [], [], []
    current = None
    mode = "intro"
    bucket: list[str] = []

    def push_block():
        nonlocal bucket, current
        if current is None and not bucket:
            return
        blocks.append((current or "Практика", bucket))
        bucket = []

    for para in paragraphs[1:]:
        if CLOSING.match(para):
            if mode == "block":
                push_block()
            mode = "closing"
            closing.append(para)
            continue
        if mode == "closing":
            closing.append(para)
            continue
        if BLOCK.match(para):
            if mode == "block":
                push_block()
            elif bucket:
                intro.extend(bucket)
                bucket = []
            mode = "block"
            current = para
            continue
        bucket.append(para)
    if mode == "block":
        push_block()
    elif bucket:
        intro.extend(bucket)

    def cut_tail(items: list[str]) -> list[str]:
        kept = []
        for item in items:
            if item.startswith("Что я считаю принципиальным") or item.startswith("Важные авторские цитаты"):
                break
            kept.append(item)
        return kept

    return intro, blocks, cut_tail(closing)


def split_exercises(paragraphs: list[str]):
    theory, exercises = [], []
    current = None
    for para in paragraphs:
        if EXERCISE.match(para):
            if current is not None:
                exercises.append(current)
            current = [para]
        elif current is not None:
            current.append(para)
        else:
            theory.append(para)
    if current is not None:
        exercises.append(current)
    return theory, exercises


paras = unwrap(RAW)
stages_raw = []
current = []
for para in paras:
    if STAGE.match(para) and current:
        stages_raw.append(current)
        current = [para]
    else:
        current.append(para)
if current:
    stages_raw.append(current)

# Drop the preface before the first stage.
preface = []
body = []
seen_stage = False
for chunk in stages_raw:
    if chunk and STAGE.match(chunk[0]):
        seen_stage = True
    if seen_stage:
        body.append(chunk)
    else:
        preface.extend(chunk)

meta = [
    ("awakening", "I", "Пробуждение", "Осознание"),
    ("acceptance", "II", "Принятие", "Примирение с реальностью"),
    ("analysis", "III", "Анализ", "Понимание повторяющегося"),
    ("exit", "IV", "Стратегия выхода", "Безопасный и самостоятельный путь"),
    ("rebuilding", "V", "Восстановление", "Имя, тело, голос и время"),
    ("creation", "VI", "Созидание", "Свой проект"),
]

en_by_id = {stage["id"]: stage for stage in EN["stages"]}
out_stages = []
for index, chunk in enumerate(body):
    stage_id, numeral, title, subtitle = meta[index]
    en_stage = en_by_id[stage_id]
    intro, blocks, closing = split_stage(chunk)
    epigraph = next((p for p in intro if p.startswith("«") and len(p) < 220), None)
    built_blocks = []
    for block_index, (heading, block_paras) in enumerate(blocks):
        en_block = en_stage["blocks"][block_index]
        theory, exercises = split_exercises(block_paras)
        built_exercises = []
        for ex_index, ex_paras in enumerate(exercises):
            ex_title, prompts, fields = exercise_parts(ex_paras)
            en_ex = en_block["exercises"][ex_index] if ex_index < len(en_block["exercises"]) else None
            en_fields = en_ex["fields"] if en_ex else []
            built_fields = []
            for field_index, label in enumerate(fields):
                field_id = en_fields[field_index]["id"] if field_index < len(en_fields) else f"line-{field_index + 1}"
                built_fields.append({"id": field_id, "label": label})
            if not built_fields:
                built_fields = [{"id": en_fields[0]["id"] if en_fields else "notes", "label": "Мои заметки"}]
            built_exercises.append(
                {
                    "id": en_ex["id"] if en_ex else f"exercise-{ex_index + 1}",
                    "title": ex_title,
                    "prompt": prompts or [ex_paras[0]],
                    "fields": built_fields,
                }
            )
        built_blocks.append(
            {
                "id": en_block["id"],
                "title": title_of(heading),
                "paragraphs": theory,
                "exercises": built_exercises,
            }
        )
    if len(built_blocks) != len(en_stage["blocks"]):
        raise SystemExit(f"{stage_id}: {len(built_blocks)} blocks, expected {len(en_stage['blocks'])}")
    out_stages.append(
        {
            "id": stage_id,
            "numeral": numeral,
            "title": title,
            "subtitle": subtitle,
            "epigraph": epigraph,
            "intro": intro,
            "closing": closing,
            "blocks": built_blocks,
        }
    )

workbook = {"intro": preface, "stages": out_stages}
dest = ROOT / "src/content/workbook.ru.json"
dest.write_text(json.dumps(workbook, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

for stage in out_stages:
    print(f"\n== {stage['id']} blocks {len(stage['blocks'])} intro {len(stage['intro'])} closing {len(stage['closing'])}")
    for block in stage["blocks"]:
        print(f"  {block['title'][:70]} | paras {len(block['paragraphs'])} ex {len(block['exercises'])}")
        for ex in block["exercises"]:
            print(f"     * {ex['title'][:60]} fields {len(ex['fields'])} prompts {len(ex['prompt'])}")
