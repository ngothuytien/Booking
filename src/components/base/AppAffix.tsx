"use client";

import { Affix, AffixProps } from "antd";

export interface AppAffixProps extends AffixProps {}

export default function AppAffix(props: AppAffixProps) {
  return <Affix {...props} />;
}
