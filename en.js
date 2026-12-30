// 본문 용어 뒤에 영문을 붙인다: 양자화 → 양자화(quantization)
// 한 구역에서 처음 나올 때 한 번만 붙인다. 용어를 추가하려면 EN에 "한국어|english" 한 줄을 넣는다.
const EN = `대규모 언어 모델|large language model, LLM
소형 언어 모델|small language model, SLM
토큰|token
토크나이저|tokenizer
어휘|vocabulary
파라미터|parameter
활성 파라미터|active parameters
가중치|weight
신경망|neural network
손실|loss
검증 손실|validation loss
기울기|gradient
경사하강법|gradient descent
역전파|backpropagation
옵티마이저|optimizer
학습률|learning rate
추론|inference
추론 모델|reasoning model
추론 런타임|inference runtime
런타임|runtime
오픈 웨이트|open-weight
멀티모달|multimodal
임베딩|embedding
트랜스포머|transformer
어텐션|attention
멀티헤드 어텐션|multi-head attention
그룹 쿼리 어텐션|grouped-query attention, GQA
피드포워드|feed-forward
피드포워드 층|feed-forward layer, FFN / MLP
잔차 연결|residual connection
회전 위치 임베딩|rotary position embedding, RoPE
인과 마스크|causal mask
전문가 혼합|mixture of experts, MoE
로짓|logit
소프트맥스|softmax
베이스 모델|base model
채팅 템플릿|chat template
사전학습|pre-training
사후학습|post-training
파인튜닝|fine-tuning
지도 미세조정|supervised fine-tuning, SFT
지식 증류|knowledge distillation
증류|distillation
과적합|overfitting
스케일링 법칙|scaling laws
프롬프트|prompt
시스템 프롬프트|system prompt
프롬프트 캐싱|prompt caching
프롬프트 인젝션|prompt injection
인젝션|injection
탈옥|jailbreak
컨텍스트|context
컨텍스트 윈도우|context window
컨텍스트 엔지니어링|context engineering
퓨샷|few-shot
생각의 사슬|chain-of-thought, CoT
샘플링|sampling
환각|hallucination
구조화 출력|structured output
스트리밍|streaming
툴 호출|tool calling
에이전트|agent
검색 증강 생성|retrieval-augmented generation, RAG
청크|chunk
벡터|vector
벡터 DB|vector database
코사인 유사도|cosine similarity
하이브리드 검색|hybrid search
리랭킹|re-ranking
평가셋|eval set
벤치마크|benchmark
재현율|recall
가드레일|guardrail
관측|observability
프리필|prefill
디코드|decode
KV 캐시|KV cache
첫 토큰 시간|time to first token, TTFT
처리량|throughput
지연|latency
대역폭|bandwidth
메모리 대역폭|memory bandwidth
양자화|quantization
양자화 인지 학습|quantization-aware training, QAT
추측 디코딩|speculative decoding
플래시 어텐션|FlashAttention
온디바이스|on-device
메모리 매핑|memory mapping, mmap
스로틀링|throttling
열 스로틀링|thermal throttling
저메모리 종료|low memory killer, LMK
서빙|serving
배치|batch
배칭|batching
연속 배칭|continuous batching
페이지드 어텐션|PagedAttention
동시성|concurrency
텐서 병렬|tensor parallelism
콜드 스타트|cold start
폴백|fallback
어댑터|adapter
디코딩|decoding
토큰화|tokenization
디토큰화|detokenization
행렬 곱|matrix multiplication
행렬 곱셈|matrix multiplication
병목|bottleneck
가속기|accelerator
텐서 코어|tensor core`.split('\n').map(l => l.split('|'));
const EN_MAP = Object.fromEntries(EN);
TERMS.forEach(t => { t[2] = EN_MAP[t[1]] || t[2]; }); // 백과 제목도 같은 표기를 쓴다
const enTag = t => t[1] === t[2] ? '' : `<span class="en">(${t[2]})</span>`;
// 긴 용어부터 맞춘다. 앞에 글자가 붙어 있거나 이미 괄호 설명이 있으면 건너뛴다. 태그 안은 건드리지 않는다.
const EN_RE = new RegExp('<[^>]*>|(?<![가-힣A-Za-z])(' + EN.map(e => e[0]).sort((a, b) => b.length - a.length).join('|') + ')(?!\\s?\\()', 'g');
const en = (html, seen = new Set()) => html.replace(EN_RE, (m, w) => {
  if (!w || seen.has(w)) return m;
  seen.add(w);
  return `${w}(${EN_MAP[w]})`;
});
