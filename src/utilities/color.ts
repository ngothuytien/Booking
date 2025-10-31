import { colorList } from "src/constants/colors";

export function randomColor() {
  const randomInt = Math.floor(Math.random() * colorList.length);

  return colorList[randomInt];
}
