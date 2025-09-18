import React from 'react';

export interface CameraViewProps {
  onPhotoTaken: (uri: string) => void;
  onCancel: () => void;
}

declare const CameraView: React.FC<CameraViewProps>;
export default CameraView;
