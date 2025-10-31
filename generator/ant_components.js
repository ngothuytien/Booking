import fs from "fs";
import _ from "lodash-es";

const types = fs.readFileSync("node_modules/antd/es/index.d.ts", {
  encoding: "utf-8",
});

const componentMatches = types.matchAll(/export { (.*?) }/g);
const components = _.flatten(
  Array.from(componentMatches).map((m) =>
    m[1].replace("default as ", "").replaceAll(",", "").split(" ")
  )
);
components.pop();
components.pop();

console.log(components);

components.map((component) => {
  const componentFile = `"use client";
  
import { ${component}, ${component}Props } from "antd";

export interface App${component}Props extends ${component}Props {} 

export default function App${component}(props: App${component}Props) {
  return <${component} {...props} />;
};

`;

  fs.writeFileSync(`src/components/App${component}.tsx`, componentFile);
});
