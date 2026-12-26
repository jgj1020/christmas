import React,{useEffect,useRef} from 'react';

const paragraphs=[
  "자기야 너랑 2026 크리스마스를 보낼수 있어서 너무 좋았어 쪼매 나한테 서운한 일도 많았지만 그때 마다 위기를 잘 넘긴거 같아 이제 정말 6일뒤 우리가 성인이 된다니 안믿겨 진다...",
  "너와 함께한 날들 난 잊지 못할거 같아 72일동안에 추억들은 다 기쁘고 설렘으로 남은거 같아 정말 너는 나한테는 과분한 선물인거 같아 고마워 나한테 항상 예쁘게 말해줘서 고맙고 나도 부족한 부분이 아직 많은거 같아 그걸 너와 함께 맞추면서 성장 해보려고",
  "지금 이 편지는 너가 반지를 받기 전이겠지 어쨌든 이제 긴장 안하고 잘 한번 어 해볼게 나도 널 처음 보다 지금 더욱 더 좋아 하고 있어 사랑해 자기야!!"
];

export default function LetterScene({onClose}){
 const closeButton=useRef(null);
 useEffect(()=>{closeButton.current?.focus()},[]);
 return <div className="letter-layer" role="dialog" aria-modal="true" aria-labelledby="letter-title">
   <article className="letter-paper">
     <header className="letter-head"><span className="letter-star" aria-hidden="true">✦</span><h1 id="letter-title">자기에게</h1><span>2026.12.25</span></header>
     <div className="letter-body">{paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>
     <footer className="letter-footer"><button ref={closeButton} onClick={onClose}>편지 닫기</button></footer>
   </article>
 </div>
}

