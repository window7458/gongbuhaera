// ============================================================
// 문법노트 데이터 - 15개 항목, 섹션별로 구조화
// h: 소제목(파란색으로 표시) / body: 설명(검정) / ex: 예문(회색 이탤릭) / cf: 참고(빨간색)
// ============================================================

const GRAMMAR_TOPICS = [
  {
    id: 'sentence', title: '문장의 형식', icon: '📐',
    sections: [
      { h: '1형식 (S+V, 완전자동사)', body: '동사만으로 완전한 문장. fly, grow, smile, rise 등', ex: 'Time flies. / Stars twinkle in the dark sky.' },
      { h: '2형식 (S+V+C, 불완전자동사)', body: 'be, become, get, feel, grow, look, seem, turn, sound 등. 명사보어(S=C)/형용사보어(S≠C).', ex: 'He is a soldier. (S=C) / He is gloomy. (S≠C)' },
      { h: 'become형·remain형·지각동사+형용사', body: 'become/grow/get/go/come/run/fall/turn + 명사·형용사 = "~이 되다". remain/keep/lie/hold/continue = "계속 ~하다". feel/smell/sound/taste + 형용사 = 2형식.', ex: 'He went mad. / He remained silent. / This tastes sweet.' },
      { h: '유사보어', body: 'live, die, marry, go, be born, stand, sit, return 등 완전자동사도 보어가 오면 2형식이 됨 (주어 상태 설명).', ex: 'He died a beggar. / The old man sat surrounded by children.' },
      { h: '3형식 (S+V+O, 완전타동사)', body: '목적어는 명사·대명사·부정사·동명사·명사절 가능.', ex: 'Everybody wishes to succeed. / He always avoids making a promise.' },
      { h: '부정사만/동명사만 목적어로 취하는 동사', body: '부정사만: wish, hope, decide, care, choose, determine, pretend, refuse 등. 동명사만: mind, enjoy, give up, stop, finish, avoid, escape, admit, deny, consider, practice, risk, miss, postpone 등.' },
      { h: '4형식 (S+V+I.O+D.O, 수여동사)', body: 'give, teach, lend, buy, ask, bring, show, send, write 등. 4형식→3형식 전환 시 전치사: to(pay,bring,hand,deny,sell,send,lend,give), for(buy,build,make,get,order), of(ask), on(play,impose,bestow,confer).', ex: 'I gave her the book. = I gave the book to her.' },
      { h: '5형식 (S+V+O+O.C, 불완전타동사)', body: 'make, elect, find, leave, call, name, keep, appoint 등. O.C 형태: 명사/대명사(=목적어), 형용사(상태), 부정사·현재분사(능동), 과거분사(수동).', ex: 'I believe him diligent. / I saw the suspected man enter the building.' },
      { h: '지각동사·사역동사 + 원형부정사', body: '지각동사: see, behold, observe, hear, notice, look at, listen to, watch, feel. 사역동사: let, make, have, bid, help. 뒤에 원형부정사(동사원형).' },
      { h: '자동사·타동사 혼동', body: '타동사인데 자동사로 착각: attend(참석), become(어울리다), discuss, resemble, greet, marry, approach, mention (전치사 없이 목적어). 자동사인데 타동사로 착각: graduate from, complain of, wait for, experiment with, sympathize with, interfere with, consent to.' },
      { h: '공급동사', body: 'endow/entrust/supply/provide/furnish/present/fill/equip A with B = A에게 B를 주다·공급하다.' },
    ]
  },
  {
    id: 'tense', title: '시제', icon: '⏰',
    sections: [
      { h: '현재시제', body: '현재 사실, 습관, 불변의 진리·속담(현재시제), 왕래발착동사의 미래 대용, 시간·조건 부사절의 미래 대용.', ex: 'The sun rises in the east. / He starts for Seoul tomorrow.' },
      { h: '과거시제', body: '과거의 동작·상태·습관·경험. used to+VR(과거 규칙적 습관), would+VR(과거 불규칙적 습관).', ex: 'I used to get up early. / He would often sit up late.' },
      { h: '미래시제', body: '단순미래(자연현상,능력,감정 등) vs 의지미래(화자·청자의 의지). will의 특수용법: 주어의 강한 의지, 현재의 습관·경향.' },
      { h: '진행형', body: '진행형을 쓰지 않는 동사(지감소상): 지각(see,hear,feel-무의지),감정(존재:be,seem,resemble),소유(have,belong,own),상태 동사는 원칙적으로 진행형 불가.' },
      { h: '현재완료 (have+p.p.)', body: '완료(just,already,yet), 결과, 경험(ever,never,before), 계속(since,for). 과거를 나타내는 ago,yesterday,then과 함께 못 씀.', ex: 'I have just finished my work. / Have you ever seen a tiger?' },
      { h: '과거완료 / 미래완료', body: '과거완료(had+p.p): 과거 기준 그 이전. no sooner~than, hardly~when(before)은 과거완료+도치. 미래완료(will have+p.p): 미래 기준 완료.', ex: 'No sooner had they seen a policeman than they ran away.' },
    ]
  },
  {
    id: 'verbforms', title: '동사의 규칙·불규칙 활용', icon: '🔤',
    sections: [
      { h: '규칙활용', body: '원형+ed. 단모음+단자음으로 끝나고 강세가 뒤에 오면 자음 중복+ed (omit→omitted, prefer→preferred). 예외: visited, offered, limited.' },
      { h: 'A-A-A형', body: 'burst, cast, cost, cut, hit, hurt, let, put, set, shed, shut, spread, thrust, upset, read' },
      { h: 'A-B-A / A-A-B형', body: 'A-B-A: become-became-become, come-came-come, run-ran-run. A-A-B: beat-beat-beaten' },
      { h: 'A-B-B형', body: 'bend-bent, bring-brought, buy-bought, catch-caught, feel-felt, keep-kept, leave-left, lose-lost, meet-met, say-said, sell-sold, sleep-slept, teach-taught, think-thought, win-won 등' },
      { h: 'A-B-C형', body: 'begin-began-begun, break-broke-broken, choose-chose-chosen, drive-drove-driven, eat-ate-eaten, fly-flew-flown, know-knew-known, speak-spoke-spoken, write-wrote-written 등' },
      { h: '뜻에 따라 활용이 달라지는 동사', body: 'bear(참다)-bore-borne / bear(낳다)-bore-born. lie(눕다)-lay-lain / lie(거짓말)-lied-lied. hang(걸다)-hung-hung / hang(교수형)-hanged-hanged.', cf: 'born vs borne: be born(태어나다) / be borne by(~가 낳다), bear-bore-borne(참다,운반하다)' },
      { h: '혼동하기 쉬운 동사 짝', body: 'fall(떨어지다)-fell-fallen ↔ fell(넘어뜨리다)-felled. find-found-found ↔ found(설립하다)-founded. lie(눕다)-lay-lain ↔ lay(놓다)-laid-laid. rise-rose-risen ↔ raise-raised-raised. wind(감다)-wound-wound ↔ wound(상처)-wounded-wounded.' },
    ]
  },
  {
    id: 'modal', title: '조동사', icon: '🔧',
    sections: [
      { h: 'May/Might', body: '허락(~해도 좋다), 추측(~일지도 모른다: may have p.p=과거추측), may well+VR(~하는 게 당연), may as well A as B(B하느니 A하는게 낫다).' },
      { h: 'Can/Could', body: '능력·가능, 추측(강한 의혹: Can it be true?), cannot be(~일리 없다=cannot have p.p 과거), cannot~too(아무리 ~해도 지나치지 않다).' },
      { h: 'Must/Have to', body: '필요·의무(=have to), 추측(~임에 틀림없다, ↔cannot be). must not(금지) ≠ need not(불필요). must의 과거형은 had to.' },
      { h: 'Will/Would/Shall', body: '의지조동사, 습관(will:현재 불규칙적 습관, would:과거 불규칙적 습관), 거절·고집(will not=아무리 해도 ~안 하다).' },
      { h: 'Should', body: '의무(=ought to), 과거의 비난·후회(should have p.p=~했어야 했는데), 이성적 판단(It is necessary/natural that+should), 감정적 판단(It is a pity that+should), 주장·명령·요구+that+should+VR.' },
      { h: 'Ought to / Need / Used to', body: 'ought to have p.p(과거 유감). need는 부정·의문문에서만 조동사. used to+VR(과거 규칙적 습관/상태). be used to+명사·동명사(~에 익숙하다)와 구별.' },
    ]
  },
  {
    id: 'voice', title: '태', icon: '🔄',
    sections: [
      { h: '능동태→수동태 전환', body: '목적어→주어, 동사→be+p.p., 주어→by+목적격. have, resemble, lack, become 등은 수동태 불가.' },
      { h: '4형식 문장의 수동태', body: 'I.O 또는 D.O를 주어로 2개의 수동태 가능. I.O가 보류목적어일 때 to/for/of 사용. envy,call,kiss,answer,save,spare는 I.O만 주어 가능.', ex: 'I was given the book by Tom. / A letter was sent (to) me by him.' },
      { h: '5형식 문장의 수동태', body: '5형식→2형식. 지각·사역동사의 원형부정사는 수동태에서 to부정사로 바뀜. let,have는 수동태 없음(let→be allowed to, have→be asked to).', ex: 'He was seen to enter the room. / I was allowed to go.' },
      { h: 'by 이외의 전치사를 쓰는 수동태', body: 'be known to(~에게 알려지다), be covered with, be surprised at, be pleased with, be interested in, be tired of, be crowded with.' },
      { h: '주의할 수동태', body: '동작수동(반복되는 동작) vs 상태수동(현재 상태). 시초수동: become/grow/get+p.p = "~하게 되다"(동기).' },
    ]
  },
  {
    id: 'infinitive', title: '부정사', icon: '➡️',
    sections: [
      { h: '명사적 용법', body: '주어/목적어/보어/동격. 가주어 It~진주어 to. 의문사+to부정사(명사구).', ex: 'It is very hard to study English. / I don\'t know what to do.' },
      { h: '형용사적 용법', body: '한정적(명사 뒤 수식) / 서술적(be+to: 예정,의무,가능,운명,의도).', ex: 'I have no friend to help me. / We are to meet at five.' },
      { h: '부사적 용법', body: '목적(~하기 위해), 결과(~해서 ~되다), 원인(감정형용사+to), 조건, 양보, 이유·판단근거, 정도(too~to, enough to).', ex: 'He grew up to be a doctor. / I am glad to see you.' },
      { h: '독립부정사', body: 'To tell the truth(사실을 말하면), so to speak(말하자면), strange to say(이상하지만), to make matters worse(설상가상으로), needless to say.' },
      { h: '원형부정사', body: '지각동사·사역동사(make,have,let,help,bid) 다음에는 to 없이 동사원형.', ex: 'I saw him enter the room. / Let me introduce myself.' },
      { h: '의미상의 주어', body: 'for+목적격(일반) vs of+목적격(사람 성질 형용사: kind,foolish,wise,careful 등).', ex: 'It is kind of you to say so. / It is hard for me to solve it.', cf: 'of+목적격은 본주어로 전환 가능(You are kind to say so), for+목적격은 원칙적으로 불가' },
    ]
  },
  {
    id: 'gerund', title: '동명사', icon: '🔁',
    sections: [
      { h: '동명사의 역할', body: '주어/목적어(타동사·전치사)/보어. 동명사는 "미래성 없는 과거·일반적" 의미, 부정사는 "미래적·구체적" 의미.', ex: 'His hobby is collecting stamps. / Thank you for answering so promptly.' },
      { h: '동명사 vs 현재분사', body: '동명사(명사, 용도·목적: a sleeping car=침대차) vs 현재분사(형용사, 상태·동작: a sleeping child=자는 아이).' },
      { h: '동명사의 의미상 주어', body: '문장 주어와 같으면 생략. 다르면 소유격(또는 목적격)으로 표시.', ex: 'I don\'t like your going to such a place.' },
      { h: '동명사 관용표현 (핵심)', body: 'There is no ~ing(~할 수 없다), It is no use ~ing(~해도 소용없다), cannot help ~ing(=cannot but+VR, ~하지 않을 수 없다), on ~ing(~하자마자), cannot~too(아무리 ~해도 지나치지 않다), be busy ~ing, feel like ~ing(~하고 싶다), be on the point of ~ing(막 ~하려던 참), look forward to ~ing(고대하다), be used to ~ing(~에 익숙하다), be worth ~ing(~할 가치가 있다).' },
      { h: 'that절 → 동명사 전환', body: 'insist on, decide on, hear/think/know of, be sorry for, be glad/sure/aware of 등 + ~ing.', ex: 'I insisted on his being invited. (=I insisted he should be invited)' },
    ]
  },
  {
    id: 'participle', title: '분사', icon: '🎭',
    sections: [
      { h: '현재분사 vs 과거분사', body: '현재분사(능동, ~하는): a walking man. 과거분사(수동, ~된): a wounded soldier.' },
      { h: '분사의 한정적 용법', body: '분사 단독이면 명사 앞, 목적어·보어·부사구 동반하면 명사 뒤.', ex: 'the sleeping baby / people living in the city' },
      { h: '분사의 서술적 용법', body: '주격보어(He sat reading.) / 목적격보어(I saw him crossing the street.)' },
      { h: 'have/get + 목적어 + p.p.', body: '이익(~하게 시키다) 또는 손해(~을 당하다).', ex: 'I had my hair cut. (이익) / I had my watch stolen. (손해)' },
      { h: '분사구문', body: '접속사+주어+동사 → 분사구문으로 축약. 시제 같으면 현재분사, 본동사보다 앞서면 Having p.p.', ex: 'As I live in the country, I am healthy. → Living in the country, I am healthy.' },
      { h: '비인칭 독립분사구문 & Being/Having been 생략', body: 'Generally speaking, Strictly speaking, Judging from, Talking of, Considering, Compared with 등은 관용적으로 의미상 주어 생략. 형용사·명사·과거분사 앞의 Being/Having been도 생략 가능.', ex: 'Generally speaking, women live longer than men. / (Being) Angry, he said nothing.' },
    ]
  },
  {
    id: 'relative', title: '관계사', icon: '🔗',
    sections: [
      { h: '관계대명사 종류', body: 'who(사람)-whose-whom, which(사물·동물)-whose/of which-which, that(공통, 소유격 없음), what(선행사 포함, ~하는 것).' },
      { h: 'that를 주로 쓰는 경우', body: '선행사에 최상급·서수·the very·the only·the same·all·every·no 등이 있을 때, 선행사가 사람+동물일 때, 의문사 who가 선행사일 때.', cf: '동격의 that과 구별: The fact that he is honest = The fact of his being honest (동격, 완전한 문장 옴)' },
      { h: '관계대명사의 생략', body: '목적격 관계대명사, 주격보어·목적격보어로 쓰일 때, 「주격+be동사」는 함께 생략 가능. 계속적 용법은 생략 불가.' },
      { h: '제한적 용법 vs 계속적 용법', body: '콤마 없음(제한, 뒤에서 수식) vs 콤마 있음(계속적, 앞에서부터 해석, and/but/for+대명사로 전환 가능). that는 계속적 용법 불가.', ex: 'He had two sons, who became doctors. (콤마: 아들 둘 다 의사)' },
      { h: '복합관계대명사', body: 'whoever(=anyone who), whatever(=anything that), whichever. 양보의 부사절: however=no matter how.' },
      { h: '관계부사', body: 'when(때, at/in which), where(장소, at/in which), why(이유, for which), how(방법, in which, the way와 같이 못 씀).', ex: 'This is the house where I live.' },
      { h: '유사관계대명사 as, but, than', body: 'such/the same+as, no+but(=that~not), 비교급+than(주격·목적격 역할).', ex: 'There is no rule but has exceptions. (=that has not)' },
    ]
  },
  {
    id: 'subjunctive', title: '가정법', icon: '💭',
    sections: [
      { h: '가정법 과거', body: 'If+S+과거동사(were)~, S+조동사과거+VR. 현재 사실의 반대.', ex: 'If I were rich, I would travel. (실제로 부자가 아님)' },
      { h: '가정법 과거완료', body: 'If+S+had p.p.~, S+조동사과거+have p.p. 과거 사실의 반대.', ex: 'If I had studied harder, I would have passed. (실제로 열심히 안 했음)' },
      { h: '혼합가정법', body: 'If+S+had p.p.(과거 조건), S+조동사과거+VR(현재 결과).', ex: 'If he had taken the medicine, he wouldn\'t be sick now.' },
      { h: 'I wish / as if', body: 'I wish+과거(현재 반대 소망), I wish+had p.p.(과거 반대 소망). as if+과거(현재 반대), as if+had p.p.(과거 반대).', ex: 'I wish I were a bird. / He talks as if he knew everything.' },
      { h: 'But for / Without', body: '가정법과거: If it were not for=Were it not for(~이 없다면). 가정법과거완료: If it had not been for(~이 없었다면).' },
      { h: '가정법 미래', body: 'If+S+should+VR(강한 의심,미래) / If+S+were to+VR(불가능한 가정). 주절엔 would/should/could/might만.', ex: 'If the sun were to rise in the west, I would still love you.' },
      { h: '조건절 대용어구', body: '전치사(With guns, we could win.), 조건 접속사(unless=if~not, provided that, granted that), 명령문+and/or.' },
    ]
  },
  {
    id: 'comparison', title: '비교구문', icon: '⚖️',
    sections: [
      { h: '원급 비교', body: 'as+원급+as(동등), not so~as(열등). as~as possible(=as~as one can), as~as any(누구 못지않게).', ex: 'She is as tall as Tom. / Do it as fast as possible.' },
      { h: '비교급', body: 'much/still/even/(by)far+비교급(강조). the+비교급(of the two, 원인 부사절, the~the 구문).', ex: 'The more one has, the more he wants.' },
      { h: '최상급', body: 'the+최상급(형용사)/최상급(부사, the 없음). by far the+최상급(강조). the last+명사+to(결코 ~않을).', ex: 'She is by far the tallest player.' },
      { h: '최상급 표현 전환', body: '부정주어+so~as / 부정주어+비교급+than / 주어+비교급+than any other+단수 / 주어+최상급+of all.', ex: 'No mountain is higher than Mt. Everest. = Mt. Everest is higher than any other mountain.' },
      { h: '라틴어 비교급', body: 'senior, junior, superior, inferior, major, minor 등은 than 대신 to 사용.', ex: 'He is three years senior to me.' },
      { h: '관용 비교 표현', body: 'no more~than(A가 아닌건 C가 아닌것과 같다=양자부정), no less~than(양자긍정), not more than(=at most), not less than(=at least), no more than(=only), no less than(=as much as).' },
    ]
  },
  {
    id: 'noun_article', title: '명사와 관사', icon: '📖',
    sections: [
      { h: '명사의 종류', body: '고유명사·추상명사·보통명사·물질명사·집합명사. 셀 수 있는 것(보통,집합) vs 셀 수 없는 것(물질,고유,추상).' },
      { h: '집합명사 vs 군집명사', body: '집합명사(단체 전체, 단수 취급) vs 군집명사(개체별, 복수 취급).', ex: 'The audience was large. (집합) / The audience were moved to tears. (군집)' },
      { h: '물질명사의 수량 표시', body: 'a piece of paper, a cup of tea, a glass of water, a slice of bread 등.' },
      { h: '정관사 the의 주요 용법', body: '앞에 나온 명사 반복, 수식어구로 한정, 유일무이한 것(the sun), 최상급·서수·same 앞, 악기 이름 앞, the+형용사=복수보통명사(the rich=부자들).' },
      { h: '관사의 생략', body: '식사·질병·운동·계절·학과명, 관직+고유명사(Professor Lee), 짝을 이루는 명사(father and son), 공공건물이 본래 목적으로 쓰일 때(go to school=공부하러).' },
    ]
  },
  {
    id: 'pronoun', title: '대명사', icon: '👤',
    sections: [
      { h: '총인칭 (일반적인 사람)', body: 'we, you, they, one이 특정인이 아닌 일반인을 가리킴.', ex: 'One should keep one\'s word.' },
      { h: 'It의 다양한 용법', body: '가주어/가목적어, 비인칭(날씨,시간,거리,계절), It~that 강조구문.', ex: 'It was I that bought the book yesterday.' },
      { h: 'this/that, the former/the latter', body: '가까운 것(this)/먼 것(that). 전자(the former)/후자(the latter). that of~, those of~(명사 반복 회피).' },
      { h: 'one, another, other(s)', body: 'one(같은 종류 다른 것, a+명사 대신) vs it(바로 그것, the+명사 대신). one, the other(둘) / one, another, the other(셋).', ex: 'I lost my pen; I bought one. (같은 종류) / I lost the pen; I found it. (그 물건)' },
      { h: 'some/any, no/none', body: '긍정문 some, 의문·부정·조건문 any. none(대명사, 단독) vs no(형용사, 명사 앞).' },
      { h: '재귀대명사', body: '재귀적 용법(주어=목적어) vs 강조용법(생략 가능, 강세). by oneself(홀로), for oneself(혼자 힘으로).' },
      { h: '의문대명사 & 부가의문문', body: '긍정문→부정 부가의문, 부정문→긍정 부가의문. have to는 do 사용. 명령문은 will you?.', ex: 'You have to go, don\'t you? / Open the door, will you?' },
    ]
  },
  {
    id: 'adverb', title: '부사', icon: '💫',
    sections: [
      { h: '형용사와 형태가 다른 뜻의 부사', body: 'high(높이)≠highly(매우), near(가까이)≠nearly(거의), hard(열심히)≠hardly(거의~않다), late(늦게)≠lately(최근에).' },
      { h: '빈도부사의 위치', body: 'always, often, never, sometimes 등은 일반동사 앞 / be·have동사 뒤 / 조동사와 본동사 사이.' },
      { h: 'already/yet/still', body: 'already(긍정문,이미) / yet(의문·부정문) / still(긍정·의문문, 계속).' },
      { h: 'enough의 위치', body: '형용사·부사 수식 시 뒤에, 명사 수식 시 앞/뒤 다 가능.', ex: 'He is old enough to go to school.' },
      { h: 'very vs much', body: 'very(원급,현재분사) vs much(비교급,과거분사,동사). the very+최상급 / much the+최상급.' },
    ]
  },
  {
    id: 'special', title: '특수구문 (일치·강조·생략·도치)', icon: '✨',
    sections: [
      { h: '수의 일치', body: 'either A or B/neither A nor B/not only A but also B는 B에 동사 일치. most/half/a lot of+명사는 명사 수에 일치.', ex: 'Not only you but also he is interested in music.' },
      { h: '시제의 일치', body: '주절 과거→종속절도 과거 계열. 예외: 불변의 진리·현재 습관(현재시제 유지), 역사적 사실(항상 과거).', ex: 'He said the earth goes round the sun. (불변의 진리)' },
      { h: '동사 강조', body: 'do/does/did+동사원형.', ex: 'I do know his name.' },
      { h: '강조구문 It~that', body: '주어·목적어·부사(구) 강조.', ex: 'It was Tom that broke the window.' },
      { h: '부정 강조', body: 'not~at all, in the least, whatever(조금도 ~않다).' },
      { h: '생략', body: '「주어+be동사」 생략(부사절), 반복 어구 생략, 관용적 생략(인사말,격언).', ex: 'When (he was) a boy, he liked tennis.' },
      { h: '동격', body: '명사·부정사·명사절이 앞 명사를 동격 설명.', ex: 'The fact that he is poor is known to all.', cf: '동격의 that절은 완전한 문장이 뒤따름 (관계대명사 that과 구별: 관계대명사 뒤는 불완전한 문장)' },
      { h: '삽입', body: 'I believe, I am sure, as I told you 등이 문장 중간에 삽입.', ex: 'He is, I believe, a great statesman.' },
    ]
  },
];

// 일일학습 전용 문법 서술형 테스트 (문법노트 내용을 직접 써보는 회상형 문제)
const GRAMMAR_RECALL_QUESTIONS = [
  { id: "g1", prompt: "목적격보어로 원형부정사를 쓰는 사역동사를 모두 쓰시오.", answers: ["make", "have", "let"] },
  { id: "g2", prompt: "목적격보어로 원형부정사를 쓰는 지각동사를 3개 이상 쓰시오.", answers: ["see", "watch", "hear", "feel", "notice", "listen to"] },
  { id: "g3", prompt: "가정법 과거의 형태를 쓰시오. (If + S + ___, S + ___)", answers: ["과거동사", "would", "could", "should", "might", "동사원형"] },
  { id: "g4", prompt: "가정법 과거완료의 형태를 쓰시오. (If + S + ___, S + ___)", answers: ["had p.p", "would have", "could have"] },
  { id: "g5", prompt: "상관접속사를 3개 이상 쓰시오. (both A and B 같은 형태)", answers: ["both A and B", "either A or B", "neither A nor B", "not only A but also B"] },
  { id: "g6", prompt: "not only A but also B가 주어로 쓰일 때 동사는 어디에 수를 일치시키는지 쓰시오.", answers: ["B"] },
  { id: "g7", prompt: "관계대명사 that만 쓰는 경우를 2가지 이상 쓰시오. (선행사 조건)", answers: ["최상급", "서수", "the only", "the very", "the same", "all", "every", "no", "사람+동물"] },
  { id: "g8", prompt: "동명사를 목적어로 취하는 동사를 3개 이상 쓰시오.", answers: ["enjoy", "finish", "avoid", "mind", "give up", "consider", "suggest", "practice", "quit", "postpone"] },
  { id: "g9", prompt: "to부정사를 목적어로 취하는 동사를 3개 이상 쓰시오.", answers: ["want", "hope", "decide", "plan", "promise", "wish", "expect", "refuse", "agree"] },
  { id: "g10", prompt: "remember/forget/try 뒤에 to부정사와 동명사가 올 때 의미 차이가 있다. try + to부정사의 뜻을 쓰시오.", answers: ["~하려고 노력하다", "노력하다"] },
  { id: "g11", prompt: "used to, be used to, get used to 중 '~하는데 익숙하다'의 뜻인 것을 쓰시오.", answers: ["be used to"] },
  { id: "g12", prompt: "비교급 강조 부사를 2개 이상 쓰시오.", answers: ["much", "even", "still", "far", "a lot"] },
  { id: "g13", prompt: "the 비교급~, the 비교급~ 구문의 뜻을 쓰시오.", answers: ["~할수록 더 ~하다"] },
  { id: "g14", prompt: "빈도부사(always, often, never 등)의 일반적인 위치 규칙을 쓰시오.", answers: ["일반동사 앞", "be동사 뒤", "조동사와 본동사 사이"] },
  { id: "g15", prompt: "수동태로 쓸 수 없는 동사(자동사, 상태동사 등)를 2개 이상 쓰시오.", answers: ["resemble", "have", "belong to", "exist", "happen", "occur", "consist of"] },
  { id: "g16", prompt: "It~that 강조구문에서 강조할 수 있는 문장성분을 2가지 이상 쓰시오.", answers: ["주어", "목적어", "부사", "부사구", "부사절"] },
  { id: "g17", prompt: "동사 강조 표현의 형태를 쓰시오.", answers: ["do", "does", "did", "동사원형"] },
  { id: "g18", prompt: "관계대명사 계속적 용법에서 콤마(,) 뒤에 관계대명사 that을 쓸 수 없다는 규칙을 기억하는지, that 대신 무엇을 써야 하는지 쓰시오.", answers: ["who", "which"] },
];
