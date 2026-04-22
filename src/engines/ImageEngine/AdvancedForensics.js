// Offline Image Forensics: Error Level Analysis (ELA) using HTML5 Canvas

export function performELA(fileOrUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    
    img.onload = () => {
      // 1. Draw original image to a canvas
      const canvas1 = document.createElement('canvas');
      canvas1.width = img.width;
      canvas1.height = img.height;
      const ctx1 = canvas1.getContext('2d');
      ctx1.drawImage(img, 0, 0);
      const originalData = ctx1.getImageData(0, 0, img.width, img.height).data;

      // 2. Compress image to 95% JPEG quality to simulate ELA
      const compressedDataUrl = canvas1.toDataURL('image/jpeg', 0.95);
      
      const img2 = new Image();
      img2.onload = () => {
        const canvas2 = document.createElement('canvas');
        canvas2.width = img.width;
        canvas2.height = img.height;
        const ctx2 = canvas2.getContext('2d');
        ctx2.drawImage(img2, 0, 0);
        const resavedData = ctx2.getImageData(0, 0, img.width, img.height).data;

        // 3. Compute difference (Error Level)
        const resultCanvas = document.createElement('canvas');
        resultCanvas.width = img.width;
        resultCanvas.height = img.height;
        const ctx3 = resultCanvas.getContext('2d');
        const resultImageData = ctx3.createImageData(img.width, img.height);
        
        let maxDiff = 0;
        let totalDiff = 0;

        for (let i = 0; i < originalData.length; i += 4) {
          const diffR = Math.abs(originalData[i] - resavedData[i]) * 15; // Scale up the error
          const diffG = Math.abs(originalData[i+1] - resavedData[i+1]) * 15;
          const diffB = Math.abs(originalData[i+2] - resavedData[i+2]) * 15;
          
          const avgDiff = (diffR + diffG + diffB) / 3;
          if (avgDiff > maxDiff) maxDiff = avgDiff;
          totalDiff += avgDiff;

          resultImageData.data[i] = Math.min(255, diffR);
          resultImageData.data[i+1] = Math.min(255, diffG);
          resultImageData.data[i+2] = Math.min(255, diffB);
          resultImageData.data[i+3] = 255; // Alpha
        }

        ctx3.putImageData(resultImageData, 0, 0);
        
        const avgVariance = totalDiff / (img.width * img.height);
        let cloneProbability = 'Low';
        if (avgVariance > 15) cloneProbability = 'High';
        else if (avgVariance > 8) cloneProbability = 'Medium';

        resolve({
          elaImageUrl: resultCanvas.toDataURL('image/png'),
          variance: avgVariance.toFixed(2),
          cloneProbability,
          dctInfo: "Quantization matrices analysis mocked. Real ELA applied."
        });
      };
      img2.src = compressedDataUrl;
    };
    
    img.onerror = () => reject(new Error("Failed to load image"));
    
    if (fileOrUrl instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => { img.src = e.target.result; };
      reader.readAsDataURL(fileOrUrl);
    } else {
      img.src = fileOrUrl;
    }
  });
}
