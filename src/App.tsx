import { useState } from 'react';
import PictureCard from './components/PictureCard';
import { generateAudio } from './lib/audio.ts';

const userPrompt = `
  分析图片内容，找出最能描述图片的一个英文单词，尽量选择更简单的A1~A2的词汇。

  返回JSON 数据：
  {
    "image_discription": "图片描述",
    "representative_word": "图片代表的英文单词",
    "example_sentence": "结合英文单词和图片描述，给出一个简单的例句",
    "explaination": "结合图片解释英文单词，段落以Look at ...开头，将段落分句，每一句单独一行，解释的最后给一个日常生活有关的问句",
    "explanation_replys": ["根据explaination给出的回复1", "根据explaination给出的回复2"],
  }
`;

function App() {
  const [imagePreview, setImagePreview] = useState('');
  const [word, setWord] = useState('请上传图片');
  const [audio, setAudio] = useState('');
  const [sentence, setSentence] = useState('');
  const [detailExpand, setDetailExpand] = useState(false);
  const [explainations, setExplainations] = useState<string[]>([]);
  const [expReply, setExpReply] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const update = async (imageData: string) => {
    setLoading(true);
    setImagePreview(imageData);
    const endpoint = import.meta.env.VITE_KIMI_API_ENDPOINT + '/chat/completions';
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_KIMI_API_KEY}`,
    };
    setWord('分析中...');
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: 'moonshot-v1-8k-vision-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image_url',
                  image_url: {
                    url: imageData,
                  },
                },
                {
                  type: 'text',
                  text: userPrompt,
                },
              ],
            },
          ],
          stream: false,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Kimi API request failed with status ${response.status}: ${text}`);
      }

      const data = await response.json();
      const replyData = JSON.parse(data.choices[0].message.content);
      
      setWord(replyData.representative_word);
      setSentence(replyData.example_sentence);
      setExplainations(replyData.explaination.split('\n').filter((item: string) => item !== ''));
      setExpReply(replyData.explanation_replys);

      const audioUrl = await generateAudio(replyData.example_sentence);
      setAudio(audioUrl);
    } catch (error) {
      console.error('Error updating:', error);
      setWord('分析失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (imageData: string) => {
    update(imageData);
  };

  return (
    <div className="container">
      <PictureCard word={word} audio={audio} onUpdateImage={handleSubmit} loading={loading}/>
      <div className="output">
        <div>{sentence}</div>
        <div className="details">
          <button onClick={() => setDetailExpand(!detailExpand)}> Talk bout it </button>
          {!detailExpand ? (
            <div className="fold"></div>
          ) : (
            <div className="expand">
              <img src={imagePreview} alt="preview" />
              <div className="explaination">
                {explainations.map((item, index) => (
                  <p key={index}>{item}</p>
                ))}
              </div>
              <div className="reply">
                {expReply.map((item, index) => (
                  <p key={index}>{item}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: start;
          margin: 0;
          padding: 0;
          width: 100vw;
          height: 100vh;
          font-size: .85rem;
          background: linear-gradient(180deg, rgb(235, 189, 161) 0%, rgb(71, 49, 32) 100%);
        }
        .output {
          margin-top: 20px;
          width: 80%;
          text-align: center;
          font-weight: bold;
          color: white;
        }
        .details {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
        }
        .details button {
          background-color: black;
          color: white;
          width: 160px;
          height: 32px;
          border-radius: 8px 8px 0 0;
          border: none;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
        }
        .details .fold {
          width: 200px;
          height: 30px;
          background-color: white;
          border-top-left-radius: 8px;
          border-top-right-radius: 8px;
        }
        .details .expand {
          width: 200px;
          height: 88vh;
          background-color: white;
          border-top-left-radius: 8px;
          border-top-right-radius: 8px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .expand img {
          width: 80%;
          margin-top: 20px;
          border-radius: 6px;
        }
        .expand .explaination {
          color: black;
          font-weight: normal;
          margin-top: 20px;
        }
        .expand .explaination p {
          margin: 0 10px 10px 10px;
        }
        .expand .reply {
          color: black;
          font-weight: normal;
          margin-top: 20px;
          width: 100%;
        }
        .expand .reply p {
          padding: 4px 10px;
          margin: 0 10px 10px 10px;
          border-radius: 6px;
          border: solid 1px grey;
        }
      `}</style>
    </div>
  );
}

export default App;
