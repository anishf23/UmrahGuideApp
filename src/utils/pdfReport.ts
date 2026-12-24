import {
  NativeModules,
  Platform,
  Share,
  TurboModuleRegistry,
} from 'react-native';

export interface PdfReportRow {
  step: string;
  start: string;
  end: string;
  duration: string;
  photoUri?: string;
}

export interface PdfReportPayload {
  title: string;
  hajiName?: string;
  dateLabel: string;
  summaryLine: string;
  totalStepTime: string;
  fileName: string;
  rows: PdfReportRow[];
}

export interface PdfReportResult {
  success: boolean;
  mode: 'pdf' | 'share';
  fileName: string;
  path?: string;
  opened?: boolean;
}

interface NativePdfModule {
  generateAndOpenPdf: (payload: PdfReportPayload) => Promise<{
    fileName: string;
    path: string;
    uri: string;
    opened: boolean;
  }>;
}

const getReportPdfModule = (): NativePdfModule | null => {
  try {
    if (Platform.OS !== 'android') {
      return null;
    }
    const mod =
      (TurboModuleRegistry.get('ReportPdf') as NativePdfModule | null) ??
      (NativeModules.ReportPdf as NativePdfModule | undefined);
    return mod ?? null;
  } catch {
    return null;
  }
};

export const formatTextReport = (payload: PdfReportPayload): string => {
  const header = [
    payload.title,
    ...(payload.hajiName ? [`Haji: ${payload.hajiName}`] : []),
    payload.dateLabel,
    payload.summaryLine,
    '',
    'Step | Start | End | Time',
    '----------------------------------',
  ];
  const body = payload.rows.map(
    r => `${r.step} | ${r.start} | ${r.end} | ${r.duration}`,
  );
  const footer = [
    '----------------------------------',
    `Total step time: ${payload.totalStepTime}`,
  ];
  return [...header, ...body, ...footer].join('\n');
};

/**
 * Generates and opens a real A4 PDF report on Android (saved to Downloads).
 * Falls back cleanly to native Share sheet if the PDF module isn't linked yet
 * or on iOS.
 */
export const exportUmrahReportPdf = async (
  payload: PdfReportPayload,
): Promise<PdfReportResult> => {
  const nativePdf = getReportPdfModule();
  if (nativePdf) {
    try {
      const res = await nativePdf.generateAndOpenPdf(payload);
      return {
        success: true,
        mode: 'pdf',
        fileName: res.fileName,
        path: res.path,
        opened: res.opened,
      };
    } catch {
      // Fallback to share sheet if PDF creation fails
    }
  }

  try {
    await Share.share({
      title: payload.title,
      message: formatTextReport(payload),
    });
    return {
      success: true,
      mode: 'share',
      fileName: payload.fileName,
    };
  } catch {
    return {
      success: false,
      mode: 'share',
      fileName: payload.fileName,
    };
  }
};
