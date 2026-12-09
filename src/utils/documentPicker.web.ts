export type DocumentPickerResponse = {
  name?: string;
  size?: number;
  type?: string;
  uri?: string;
};

export const types = {
  allFiles: '*/*',
  images: 'image/*',
  plainText: 'text/plain',
  audio: 'audio/*',
  pdf: 'application/pdf',
  zip: '.zip',
  csv: '.csv',
  doc: '.doc',
  docx: '.docx',
  ppt: '.ppt',
  pptx: '.pptx',
  xls: '.xls',
  xlsx: '.xlsx',
} as const;

export const errorCodes = { OPERATION_CANCELED: 'OPERATION_CANCELED' } as const;

export const isErrorWithCode = (error: unknown): error is { code: string } =>
  typeof error === 'object' && error !== null && 'code' in error;

export const pick = (): Promise<DocumentPickerResponse[]> =>
  new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve([]);
        return;
      }
      resolve([
        {
          name: file.name,
          size: file.size,
          type: file.type,
          uri: URL.createObjectURL(file),
        },
      ]);
    };
    input.click();
  });
