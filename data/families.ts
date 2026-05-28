import { traditionalColors } from './colors';

export const familyLabels: Record<string, string> = {
  "all": "全部",
  "红棕 / 赭石系": "红棕·赭石",
  "红橙系": "红橙",
  "粉紫 / 玫红系": "粉紫·玫红",
  "黄色系": "黄色",
  "棕褐 / 土色系": "棕褐·土色",
  "绿色系": "绿色",
  "蓝色系": "蓝色",
  "蓝绿 / 青色系": "蓝绿·青色",
  "黑白灰 / 中性系": "黑白灰·中性"
};

export const familyOrder = [...new Set(traditionalColors.map(color => color.family))];
