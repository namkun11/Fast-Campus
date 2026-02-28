import { useEffect, useRef } from 'react';
import { DataSet } from 'vis-data';
import { Network } from 'vis-network';
import { COLORS } from '@/constants/design';
import type { KeywordCount } from '@/types';

interface MindMapProps {
  productName: string;
  positiveKeywords: KeywordCount[];
  negativeKeywords: KeywordCount[];
}

export default function MindMap({ productName, positiveKeywords, negativeKeywords }: MindMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const nodes = new DataSet<any>([
      {
        id: 'center',
        label: productName.length > 15 ? productName.slice(0, 15) + '...' : productName,
        color: { background: COLORS.primary, border: COLORS.primaryDark },
        font: { color: '#fff', size: 16, face: 'sans-serif', bold: { color: '#fff' } },
        shape: 'box',
        borderWidth: 2,
        margin: 12,
      },
      {
        id: 'positive',
        label: '긍정 키워드',
        color: { background: COLORS.positive, border: '#2d9a6a' },
        font: { color: '#fff', size: 14 },
        shape: 'box',
        margin: 8,
      },
      {
        id: 'negative',
        label: '부정 키워드',
        color: { background: COLORS.negative, border: '#e0401d' },
        font: { color: '#fff', size: 14 },
        shape: 'box',
        margin: 8,
      },
    ]);

    const edges = new DataSet<any>([
      { from: 'center', to: 'positive', color: { color: COLORS.positive }, width: 2 },
      { from: 'center', to: 'negative', color: { color: COLORS.negative }, width: 2 },
    ]);

    positiveKeywords.forEach((kw, i) => {
      const id = `pos_${i}`;
      nodes.add({
        id,
        label: `${kw.keyword}\n(${kw.count})`,
        color: { background: '#e6f7ef', border: COLORS.positive },
        font: { color: '#172B4D', size: 12 },
        shape: 'box',
        margin: 6,
        borderWidth: 1,
      });
      edges.add({
        from: 'positive',
        to: id,
        color: { color: COLORS.positive, opacity: 0.5 },
      });
    });

    negativeKeywords.forEach((kw, i) => {
      const id = `neg_${i}`;
      nodes.add({
        id,
        label: `${kw.keyword}\n(${kw.count})`,
        color: { background: '#ffebe6', border: COLORS.negative },
        font: { color: '#172B4D', size: 12 },
        shape: 'box',
        margin: 6,
        borderWidth: 1,
      });
      edges.add({
        from: 'negative',
        to: id,
        color: { color: COLORS.negative, opacity: 0.5 },
      });
    });

    const options = {
      layout: {
        hierarchical: {
          direction: 'UD',
          sortMethod: 'directed',
          levelSeparation: 100,
          nodeSpacing: 40,
          treeSpacing: 120,
        },
      },
      physics: false,
      interaction: {
        dragNodes: true,
        zoomView: true,
        dragView: true,
      },
      edges: {
        smooth: { enabled: true, type: 'cubicBezier', roundness: 0.5 },
        arrows: { to: { enabled: false } },
      },
    };

    networkRef.current = new Network(containerRef.current, { nodes, edges }, options);

    return () => {
      networkRef.current?.destroy();
    };
  }, [productName, positiveKeywords, negativeKeywords]);

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-bold text-[#172B4D]">키워드 마인드맵</h2>
      <div ref={containerRef} className="h-[350px] w-full rounded-lg border border-gray-100" />
    </div>
  );
}
