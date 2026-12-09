// 내신 대비 지문 시드 데이터.
// 실제 운영 데이터(교과서 본문)는 저작권 때문에 공개 레포에서 뺐어요.
// 아래 예시와 같은 형식으로 UNITS에 단원을 추가하면 돼요.
const EXAM_PREP_SEED = (function(){
  const UNITS = [
{
  unitTitle: "Sample Lesson. Daily Life",
  passages: [
    {
      id: "sample-d1",
      title: "Sample Dialogue",
      type: "dialogue",
      sentences: [
        { speaker: "A", en: "Did you finish your homework?",
          chunks: [{en:"Did you finish",kr:"너는 끝냈니"},{en:"your homework?",kr:"너의 숙제를?"}],
          natural: "숙제 다 했어?" },
        { speaker: "B", en: "Not yet. I will do it after dinner.",
          chunks: [{en:"Not yet.",kr:"아직."},{en:"I will do it",kr:"나는 그것을 할 거야"},{en:"after dinner.",kr:"저녁 먹고 나서."}],
          natural: "아직이야. 저녁 먹고 할게." }
      ],
      vocab: [
        {word:"finish", meaning:"끝내다"},
        {word:"homework", meaning:"숙제"},
        {word:"not yet", meaning:"아직 ~ 아니다"}
      ]
    }
  ]
}
];
  const list = [];
  UNITS.forEach(u => u.passages.forEach(p => list.push({ ...p, unitTitle: u.unitTitle })));
  return list;
})();
