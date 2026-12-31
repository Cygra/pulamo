// 14016 の塗り分け。光沢やレンズの反射を表現する描画用材質とは別に管理する。
const guide = [
  // p.2 エンジン
  ['C1 C5', 'satin silver', 'ボルトはクロームシルバー。'],
  ['C13 C14', 'satin red silver', '銘板は赤、文字はクロームシルバー。'],
  ['D3', 'al silver'],
  ['E9', 'satin', 'メッキを残し、文字を塗装。'],
  ['C2 C12', 'satin silver'],
  ['E7 E8', 'satin', 'メッキを残し、溝と縁を塗装。'],
  ['B9', 'flat'],
  ['B15 B16', 'satin al flat'],
  ['D13', 'black al'],
  ['D4', 'al black'],
  ['D8 D19', 'al'],
  ['E5', 'satin flat', '管のメッキを残す。'],
  ['B5', 'satin silver'],
  // p.3 フレーム、後輪
  ['B17', 'black'],
  ['B13', 'flat silver'],
  ['B7 B12 B10 B11', 'black silver', 'ボルトはクロームシルバー。'],
  ['D15 D16', 'al flat satin'],
  ['B19', 'black'],
  ['D6 D7', 'gold silver'],
  ['D21', 'silver steel'],
  // p.4 後輪まわり、マフラー
  ['D9 D10', 'flat satin silver'],
  ['D2', 'satin silver'],
  ['E6', 'flat silver al', 'ギヤケースは X-11 と XF-16 の混色。'],
  ['E13', '', 'メッキ仕上げ'],
  ['B14', 'flat'],
  ['C4', 'black satin silver amber', 'キャップは X-11 と X-6 の混色。'],
  ['C7 C9', 'satin silver', 'ボルトはクロームシルバー。'],
  ['C8 C10 E1 B18', 'satin'],
  // p.5 排気管、タンク、後部灯火
  ['C11', 'satin silver'],
  ['B6', 'black'],
  ['A7', 'pearl satin', 'メーターまわりはセミグロスブラック。'],
  ['A9 A10', '', '白色成形部品'],
  ['B8', 'satin flat red'],
  ['C3', 'satin silver'],
  ['F4 F5', 'amber', 'レンズの内側を塗装。'],
  ['F7', 'red', 'レンズの内側を塗装。'],
  ['D20', 'silver'],
  ['E2', '', 'メッキ仕上げ'],
  ['D1 D14 D5', 'al flat'],
  // p.6 外装。F6 の縦筋も透明成形の一部。
  ['CW', 'pearl satin', '内側はセミグロスブラック。'],
  ['A1 A2', 'pearl satin'],
  ['A4', 'pearl'],
  ['A5 A6', 'pearl', '塗装とマークは外側のみ。内側は成形色のまま。'],
  ['B3 B4', 'satin silver'],
  ['F1 F3', 'amber', 'レンズの内側を塗装。'],
  ['F2', 'flat', '透明部品の縁だけを塗装。'],
  ['E12', '', 'メッキ仕上げ'],
  ['F6', '', '透明部品・塗装なし'],
  ['E10 E11', 'flat', 'グリップ以外はメッキ仕上げ。'],
  ['B2', 'silver flat'],
  ['C6', 'satin'],
  // p.7 前輪、ハンドル
  ['D11 D12', 'gold silver'],
  ['D22 D23', 'steel gold silver'],
  ['A3 A8', 'pearl'],
  ['E3 E4', 'gold flat satin', 'インナーチューブのメッキを残す。'],
  ['D17', 'black'],
  ['D18', 'satin'],
  ['B1', 'satin flat black red white gun'],
  ['TR TF', '', 'ゴムタイヤ'],
  ['V45 V55 V65', '', 'ビニールパイプ'],
  ['S5 S20', '', '丸ビス'],
]
export const finishes = new Map()
for (const [codes, colors, note = ''] of guide) {
  for (const code of codes.split(' ')) {
    finishes.set(code, { paints: colors ? colors.split(' ') : [], note })
  }
}
