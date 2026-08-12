import React from 'react';
import MapEditor from './MapEditor';

// Example component showing how to use the cropped MapEditor
const CroppedMapEditorExample: React.FC = () => {
  const handlePolygonComplete = (points: Array<{ lat: number; lng: number }>) => {
    console.log('Polygon completed with points:', points);
  };

  return (
    <div className="w-full h-96">
      <MapEditor
        imageUrl="/path/to/your/aerial-image.jpg"
        onPolygonComplete={handlePolygonComplete}
        fixedSize={{
          width: 800,
          height: 600,
        }}
        imageFit="fill" // This will stretch the image to exact dimensions
        className="border border-gray-300 rounded-lg"
      />
    </div>
  );
};

export default CroppedMapEditorExample;
