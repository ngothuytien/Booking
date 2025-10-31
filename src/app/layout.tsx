import Assets from "src/assets";
import "swiper/swiper.min.css";
import "./globals.scss";

export const metadata = {
  icons: {
    icon: Assets.Images.Favicon.src,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
