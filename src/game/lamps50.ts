export type LampStyle = 'lantern' | 'crystal' | 'orb' | 'pillar' | 'paper' | 'rune';

export interface LampDef {
  id: number;
  recipeId: string;
  name: string;
  role: string;
  glowHex: number;
  glowCss: string;
  coreCss: string;
  frameCss: string;
  style: LampStyle;
  col: number;
  row: number;
  power: number;
  radius: number;
  /** Light RGB normalized 0..1 for chunk vertex glow */
  r: number;
  g: number;
  b: number;
}

const RAW_LAMPS: [string, string, string, string, LampStyle, number][] = [
  ['Đèn Hổ Phách', '#ffaa33', '#fff0b3', '#5c3a21', 'lantern', 1.15],
  ['Đèn Hồng Ngọc', '#ff3b5c', '#ffd1da', '#3f1f27', 'crystal', 1.2],
  ['Đèn Lục Bảo', '#22d97b', '#c4ffe0', '#1e3c2f', 'lantern', 1.18],
  ['Đèn Lam Ngọc', '#2aa8ff', '#ccebff', '#1e324a', 'crystal', 1.2],
  ['Đèn Thạch Anh Tím', '#b066ff', '#edd6ff', '#312147', 'orb', 1.18],
  ['Đèn Băng Pha Lê', '#7be8ff', '#e8fbff', '#3b586e', 'crystal', 1.25],
  ['Đèn Tuyết Tinh', '#e6f5ff', '#ffffff', '#62788f', 'paper', 1.22],
  ['Đèn Anh Đào', '#ff9ec4', '#ffe6f0', '#633742', 'paper', 1.16],
  ['Đèn Hoàng Hôn', '#ff7b47', '#ffd6c2', '#4f2c1f', 'lantern', 1.2],
  ['Đèn Bình Minh', '#ffbd66', '#fff2d6', '#5e4328', 'orb', 1.18],
  ['Đèn Đom Đóm', '#d6ff4d', '#f5ffd1', '#2c3d22', 'lantern', 1.15],
  ['Đèn Rừng Rêu', '#69d959', '#dbffd4', '#2d4528', 'paper', 1.1],
  ['Đèn Lá Thu Vàng', '#ffd43b', '#fff5cc', '#61411d', 'paper', 1.15],
  ['Đèn Lá Thu Cam', '#ff8c24', '#ffe0bf', '#5c2d19', 'lantern', 1.16],
  ['Đèn Lá Thu Đỏ', '#eb4438', '#ffc9c4', '#4d1f1d', 'lantern', 1.15],
  ['Đèn Hải Lam', '#1fd1c2', '#c7fff9', '#1b474d', 'rune', 1.26],
  ['Đèn Biển Sâu', '#176cff', '#b8d4ff', '#13284a', 'orb', 1.22],
  ['Đèn San Hô Hồng', '#ff6fa3', '#ffd6e6', '#4d2b3b', 'orb', 1.16],
  ['Đèn San Hô Cam', '#ff8559', '#ffdfd4', '#4f2e24', 'crystal', 1.14],
  ['Đèn Sa Mạc Nắng', '#ffda59', '#fff7d4', '#856235', 'pillar', 1.18],
  ['Đèn Xương Rồng', '#4cdb6b', '#d1ffdb', '#274d2d', 'pillar', 1.12],
  ['Đèn Nham Thạch', '#ff4d1a', '#ffd0bf', '#2b1b18', 'rune', 1.32],
  ['Đèn Hắc Diện', '#9b4dff', '#e0c2ff', '#1b1326', 'rune', 1.26],
  ['Đèn Trăng Bạc', '#d9e6ff', '#ffffff', '#505b70', 'orb', 1.24],
  ['Đèn Sao Băng', '#8cbaff', '#e8f1ff', '#26344f', 'crystal', 1.26],
  ['Đèn Mật Ong', '#ffc83d', '#fff4cc', '#6e471a', 'lantern', 1.18],
  ['Đèn Đồng Cổ', '#f29f61', '#ffe2cc', '#6e3f24', 'lantern', 1.14],
  ['Đèn Vàng Hoàng Kim', '#ffe24d', '#fff8cc', '#785a16', 'pillar', 1.28],
  ['Đèn Sắt Cổ Điển', '#ffd89e', '#fff6e6', '#4a4e54', 'lantern', 1.16],
  ['Đèn Titan Lạnh', '#66d6ff', '#e0f7ff', '#3a4a5e', 'rune', 1.3],
  ['Đèn Pha Lê Hồng', '#ff66d9', '#ffd6f5', '#47213e', 'crystal', 1.2],
  ['Đèn Ngọc Bích', '#28e0b2', '#d1fff3', '#1c4038', 'crystal', 1.22],
  ['Đèn Tím Huyền', '#8552ff', '#dfd4ff', '#2a1c47', 'rune', 1.2],
  ['Đèn Đỏ Thẫm', '#e62e49', '#ffc2cb', '#38151d', 'pillar', 1.16],
  ['Đèn Xanh Bạc Hà', '#66ffd9', '#e0fff7', '#264d44', 'paper', 1.15],
  ['Đèn Oải Hương', '#c799ff', '#f3e8ff', '#423354', 'orb', 1.16],
  ['Đèn Kem Ấm', '#ffebc2', '#fff9eb', '#6b533b', 'paper', 1.14],
  ['Đèn Chanh Tươi', '#e0ff47', '#f7ffd4', '#465221', 'orb', 1.15],
  ['Đèn Lục Đậm', '#1fb85a', '#c4ffda', '#193825', 'rune', 1.12],
  ['Đèn Thiên Thanh', '#54c7ff', '#d9f2ff', '#224559', 'paper', 1.2],
  ['Đèn Đá Đen Lửa', '#ff6a26', '#ffd9c7', '#1a1a1f', 'pillar', 1.24],
  ['Đèn Chuông Gió', '#a3f0ff', '#ebfcff', '#3e545e', 'lantern', 1.16],
  ['Đèn Hoa Sen', '#ff80b5', '#ffe0ed', '#3a4f38', 'orb', 1.18],
  ['Đèn Cực Quang', '#33ffd6', '#d6fff7', '#1f364d', 'rune', 1.32],
  ['Đèn Linh Hồn', '#42e0ff', '#d4f8ff', '#1e2c33', 'lantern', 1.22],
  ['Đèn Ngà Voi', '#fff4cc', '#ffffff', '#635c4e', 'pillar', 1.16],
  ['Đèn Khói Xám', '#c2d1e0', '#eef5fc', '#384047', 'lantern', 1.08],
  ['Đèn Gỗ Tuyết Tùng', '#ffb366', '#ffe8cc', '#523421', 'paper', 1.14],
  ['Đèn Đầm Lầy Xanh', '#8be663', '#e5ffd9', '#2b3d24', 'orb', 1.15],
  ['Đèn Thái Dương', '#fff066', '#ffffe0', '#8c5319', 'rune', 1.36],
];

function hexToRgbNorm(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export const LAMP_BASE_ID = 160;

export const LAMPS_50: LampDef[] = RAW_LAMPS.map(([name, glowCss, coreCss, frameCss, style, power], idx) => {
  const id = LAMP_BASE_ID + idx;
  const row = idx < 32 ? 9 : 10;
  const col = idx < 32 ? idx : idx - 32;
  const [r, g, b] = hexToRgbNorm(glowCss);
  return {
    id,
    recipeId: `lamp50_${idx + 1}`,
    name,
    role: 'Đèn phát sáng · Cầm tay & đặt sáng hang',
    glowHex: parseInt(glowCss.slice(1), 16),
    glowCss,
    coreCss,
    frameCss,
    style,
    col,
    row,
    power,
    radius: 7.5 + Math.round((power - 1.05) * 8),
    r,
    g,
    b,
  };
});

export const LAMP_BY_ID = new Map<number, LampDef>(LAMPS_50.map((l) => [l.id, l]));

export function isLamp50Block(id: number): boolean {
  return id >= LAMP_BASE_ID && id < LAMP_BASE_ID + LAMPS_50.length;
}
