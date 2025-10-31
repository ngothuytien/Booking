"use client";

import { Skeleton, SkeletonProps } from "antd";

export interface AppSkeletonProps extends SkeletonProps {}

export default function AppSkeleton(props: AppSkeletonProps) {
  return <Skeleton {...props} />;
}

AppSkeleton.Avatar = Skeleton.Avatar;
AppSkeleton.Button = Skeleton.Button;
AppSkeleton.Image = Skeleton.Image;
AppSkeleton.Input = Skeleton.Input;
AppSkeleton.Node = Skeleton.Node;
