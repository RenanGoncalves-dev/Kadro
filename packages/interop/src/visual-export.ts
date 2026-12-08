import DOMPurify from 'dompurify';
import { jsPDF } from 'jspdf';
import { getNodesBoundingBox, type DiagramPage } from '@kadro/core';

export interface VisualExportOptions {
  transparentBackground: boolean;
  backgroundColor: string;
  scale: 1 | 2 | 3;
  quality: number;
  padding: number;
}

/**
 * Sanitizes external or generated SVG markup to prevent XSS/script execution.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  if (typeof window === 'undefined') {
    // Strip script tags and inline event handlers in non-DOM test environments
    return rawSvg
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, '');
  }
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_TAGS: ['marker', 'defs', 'pattern', 'polygon', 'ellipse', 'tspan'],
    ADD_ATTR: ['marker-end', 'marker-start', 'orient', 'refX', 'refY', 'viewBox', 'dominant-baseline', 'text-anchor'],
  });
}

export function buildStandaloneSvgFromElement(
  svgElement: SVGSVGElement,
  page: DiagramPage,
  options: Pick<VisualExportOptions, 'transparentBackground' | 'backgroundColor' | 'padding'>
): { svgString: string; width: number; height: number } {
  const box = getNodesBoundingBox(page.nodes) ?? { x: 0, y: 0, width: 600, height: 400 };
  const pad = options.padding;
  const vx = box.x - pad;
  const vy = box.y - pad;
  const width = Math.max(200, Math.ceil(box.width + pad * 2));
  const height = Math.max(150, Math.ceil(box.height + pad * 2));

  const worldGroup = svgElement.querySelector('#kadro-world-layer');
  const defs = svgElement.querySelector('defs');
  const bgRect = options.transparentBackground
    ? ''
    : `<rect x="${vx}" y="${vy}" width="${width}" height="${height}" fill="${options.backgroundColor}" />`;

  const innerContent = worldGroup ? worldGroup.innerHTML : '';
  const defsContent = defs ? defs.outerHTML : '';

  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${vx} ${vy} ${width} ${height}">${defsContent}${bgRect}${innerContent}</svg>`;
  return {
    svgString: sanitizeSvgMarkup(rawSvg),
    width,
    height,
  };
}

export async function exportSvgToRasterDataUrl(
  svgString: string,
  width: number,
  height: number,
  format: 'png' | 'jpeg',
  scale: 1 | 2 | 3 = 2,
  quality = 0.92,
  backgroundColor = '#ffffff'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Contexto Canvas 2D indisponível.');

  if (format === 'jpeg') {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Falha ao rasterizar SVG.'));
      image.src = url;
    });
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportSvgToPdfBlob(
  svgString: string,
  width: number,
  height: number,
  title: string
): Promise<Blob> {
  const pngDataUrl = await exportSvgToRasterDataUrl(svgString, width, height, 'png', 2, 1, '#ffffff');
  const orientation = width >= height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [width + 40, height + 40],
  });
  pdf.setProperties({ title, creator: 'Kadro (Open Source)' });
  pdf.addImage(pngDataUrl, 'PNG', 20, 20, width, height);
  return pdf.output('blob');
}
