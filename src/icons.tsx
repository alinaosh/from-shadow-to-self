import Svg, { Path, Circle } from "react-native-svg";

type Props = { color: string };

export function IconHome({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11.2 12 4.2l8 7V20a1 1 0 0 1-1 1h-5.2v-6.2H10.2V21H5a1 1 0 0 1-1-1v-8.8Z"
        stroke={color}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconMap({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5c2.8 3.2 6 6.3 6 9.4a6 6 0 1 1-12 0c0-3.1 3.2-6.2 6-9.4Z"
        stroke={color}
        strokeWidth={1.4}
      />
      <Circle cx={12} cy={13} r={1.6} fill={color} />
    </Svg>
  );
}

export function IconBook({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 5.2h6.2A2.8 2.8 0 0 1 14 8v11.2a2.2 2.2 0 0 0-2.2-2.2H5V5.2Z"
        stroke={color}
        strokeWidth={1.4}
      />
      <Path
        d="M19 5.2h-6.2A2.8 2.8 0 0 0 10 8v11.2A2.2 2.2 0 0 1 12.2 17H19V5.2Z"
        stroke={color}
        strokeWidth={1.4}
      />
    </Svg>
  );
}

export function IconFeather({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 4.5c-6 .2-10.2 2.4-13 6.2L4.8 19.2 8 17c1.2.5 2.6.6 4 .2C16.2 16 19.2 11.2 20 4.5Z"
        stroke={color}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Path d="M8.2 12.8 14.8 8" stroke={color} strokeWidth={1.4} />
    </Svg>
  );
}

export function IconMirror({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.4c2.6 0 4.7 3.1 4.7 7.1 0 2.5-1 4.5-2.3 5.8-.5.5-.8 1.1-.8 1.8v.7H10.4v-.7c0-.7-.3-1.3-.8-1.8-1.3-1.3-2.3-3.3-2.3-5.8 0-4 2.1-7.1 4.7-7.1Z"
        stroke={color}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <Path d="M9.6 20.6h4.8" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

export function IconStar({ color }: Props) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.8 14.2 9l5.5.4-4.2 3.5 1.3 5.3L12 15.6 7.2 18.2 8.5 12.9 4.3 9.4 9.8 9 12 3.8Z"
        stroke={color}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
