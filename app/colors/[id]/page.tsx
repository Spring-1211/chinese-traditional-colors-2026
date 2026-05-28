import { notFound } from "next/navigation";
import { traditionalColors } from "@/data/colors";
import { cmykToText, cssVarName, rgbToCss, rgbToText } from "@/lib/color-utils";

type ColorPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return traditionalColors.map(color => ({ id: color.id }));
}

export async function generateMetadata({ params }: ColorPageProps) {
  const { id } = await params;
  const color = traditionalColors.find(item => item.id === id);
  if (!color) return {};
  return {
    title: `${color.name} ${color.hex} · 中国传统色`,
    description: `${color.name}属于${color.family}，色值为 ${color.hex}。${color.usage}`
  };
}

export default async function ColorPage({ params }: ColorPageProps) {
  const { id } = await params;
  const color = traditionalColors.find(item => item.id === id);
  if (!color) notFound();

  return (
    <main className="color-detail-page">
      <a href="/" className="back-link">返回色谱</a>
      <p className="detail-family">{color.family}</p>
      <h1>{color.name}</h1>
      <div className="detail-swatch page-swatch" style={{ background: rgbToCss(color.rgb) }} />
      <section className="detail-card">
        <h2>色值</h2>
        <dl>
          <div><dt>HEX</dt><dd>{color.hex}</dd></div>
          <div><dt>RGB</dt><dd>{rgbToText(color.rgb)}</dd></div>
          <div><dt>CMYK</dt><dd>{cmykToText(color.cmyk)}</dd></div>
          <div><dt>CSS</dt><dd>{cssVarName(color)}: {color.hex};</dd></div>
        </dl>
      </section>
      <section className="detail-card">
        <h2>来源与用途</h2>
        <p>{color.source}</p>
        <p>{color.story}</p>
        <p>{color.usage}</p>
      </section>
    </main>
  );
}
