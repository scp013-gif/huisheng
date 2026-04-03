import { useState, ChangeEvent } from 'react';
import defaultCameraImg from '../assets/camera.png';
import voiceIcon from '../assets/voice.png';

interface PictureCardProps {
  word: string;
  audio: string;
  onUpdateImage: (data: string) => void;
  loading:boolean;
}

const PictureCard: React.FC<PictureCardProps> = ({ word, audio, onUpdateImage,loading }) => {
  const [imgPreview, setImgPreview] = useState(defaultCameraImg);

  const updateImageData = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const data = reader.result as string;
      setImgPreview(data);
      onUpdateImage(data);
    };
    reader.onerror = (error) => {
      console.error('Error reading file:', error);
    };
  };

  const playAudio = () => {
    if (audio) {
      const audioObj = new Audio(audio);
      audioObj.play();
    }
  };

  return (
    <div className="card">
      <input
        type="file"
        id="selecteImage"
        className="input"
        accept="image/*"
        onChange={updateImageData}
        disabled={loading}
      />
      <label htmlFor="selecteImage" className="upload" style={{ cursor: loading ? 'not-allowed' : 'pointer' }}>
        <img src={imgPreview} alt="camera" className="img" style={{ cursor: loading ? 'not-allowed' : 'pointer' }} />
      </label>
      <div className="word">{word}</div>
      {audio && (
        <div className="playAudio" onClick={playAudio}>
          <img src={voiceIcon} alt="play" width="20px" />
        </div>
      )}

      <style>{`
        #selecteImage {
          display: none;
        }
        .card {
          border-radius: 8px;
          padding: 20px;
          margin-top: 40px;
          height: 280px;
          box-shadow: rgb(63,38,21) 0 3px 0px 0;
          background-color: rgb(105,78,62);
          box-sizing: border-box;
          text-align: center;
        }
        .upload {
          width: 160px;
          height: 160px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
        }
        .upload img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          cursor: pointer;
        }
        .word {
          margin-top: 20px;
          font-size: 16px;
          color: rgb(255,255,255);
        }
        .playAudio {
          margin-top: 16px;
          display: flex;
          justify-content: center;
        }
        .playAudio img {
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default PictureCard;
