// 모델 동향. 새 모델은 MODELS에 한 줄 추가하면 화면에 나온다.
// kind: api(클라우드 API) | open(오픈 웨이트) | edge(온디바이스 후보), kr: 국내 모델
const MODELS_DATE = "2026-12-29";
const M = (kind, maker, name, date, spec, price, review, url, kr) => ({kind, maker, name, date, spec, price, review, url, kr: !!kr});
const OA = "https://developers.openai.com/api/docs/models/", CL = "https://platform.claude.com/docs/en/models/", GG = "https://aistudio.google.com/docs/models/", HF = "https://huggingface.co/";
const MODELS = [
M("api","OpenAI","GPT-6.3 Astra","2026-12-11","컨텍스트 105만 · 텍스트, 이미지, 오디오 입력","$8 / $40","가장 어려운 일에 꺼내는 카드. 모든 요청에 기본으로 쓰면 비용부터 터진다.",OA+"gpt-6.3-astra"),
M("api","OpenAI","GPT-6.2 Sol","2026-11-17","컨텍스트 105만 · 텍스트, 이미지 입력","$2 / $10","Astra보다 4배 싸다. OpenAI를 쓴다면 여기서 시작하고, 부족한 요청만 올려 보내자.",OA+"gpt-6.2-sol"),
M("api","OpenAI","GPT-6 Luna","2026-09-22","컨텍스트 105만 · 텍스트, 이미지 입력","$0.1 / $0.5","분류와 추출을 대량으로 돌릴 때의 가격 기준선. 직접 서빙할 비용과 먼저 비교해 볼 상대.",OA+"gpt-6-luna"),
M("api","Anthropic","Claude Fable 5.2","","컨텍스트 100만 · 텍스트, 이미지 입력","$8 / $40","긴 호흡의 에이전트와 깊은 추론(reasoning)용. 공식 문서도 Opus로 부족할 때 쓰라고 안내한다.",CL+"fable-5-2/overview"),
M("api","Anthropic","Claude Opus 5.6","","컨텍스트 100만 · 텍스트, 이미지 입력","$4 / $20","코딩과 문서 업무의 기본 추천 모델. 생각을 끌 수 없으니 단순 작업에는 과하다.",CL+"opus-5-6/overview"),
M("api","Anthropic","Claude Sonnet 5.6","","컨텍스트 100만 · 텍스트, 이미지 입력","$2 / $10","속도와 성능의 중간 지점. GPT-6.2 Sol과 가격이 같아 내 평가셋으로 맞대결시키기 좋다.",CL+"sonnet-5-6/overview"),
M("api","Anthropic","Claude Haiku 5.5","","컨텍스트 100만 · 텍스트, 이미지 입력","$0.1부터 / $0.5부터","분류, 추출, 라우팅용 막내. 온디바이스 모델이 막힐 때 넘겨줄 폴백 후보로도 좋다.",CL+"haiku-5-5/overview"),
M("api","Google","Gemini 4 Carbon","","컨텍스트 100만 · 텍스트, 이미지, 음성, 영상, 문서 입력","$4 / $20","영상과 문서까지 한 번에 읽는 상위 추론 모델. 무료 등급이 없어 실험은 Helium이 편하다.",GG+"gemini-4-carbon"),
M("api","Google","Gemini Helium","2026-12-18","컨텍스트 100만 · 텍스트, 이미지, 음성, 영상, 문서 입력","$1.5 / $7.5","무료 등급으로 시작할 수 있다. 음성과 영상을 다루는 앱의 첫 실험용으로 추천.",GG+"gemini-helium"),
M("api","xAI","Grok 4.7","2026-09-21","컨텍스트 50만 · 추론(reasoning) 강도 조절","$2 / $6","출력 단가가 낮아 긴 답변에 유리하다. 최신 정보는 검색 툴을 켜야 안다.","https://docs.x.ai/docs/models"),
M("api","Alibaba","Qwen4-Max","2026-11-16","텍스트, 이미지, 영상 입력 · 가중치 비공개","","Qwen이라고 다 공개 모델은 아니다. 직접 띄우려면 아래 Qwen4-35B-A3B를 봐야 한다.","https://en.wikipedia.org/wiki/Qwen"),
M("api","업스테이지","Solar Pro 4","","컨텍스트 51만 · 한국어, 영어, 일본어","$0.15 / $0.6","한국어 문서 업무라면 비교 목록에 꼭 넣자. 할인판은 요청이 저장되므로 업무 데이터에는 주의.","https://console.upstage.ai/docs/models/solar-pro-4",1),

M("open","Alibaba","Qwen4-35B-A3B","2026-12-03","전체 35B, 활성 3B + 부가 22B · Ollama 파일 37GB · 컨텍스트 100만","Apache 2.0","개인 장비로 최신 구조를 체험할 후보. 활성 3B라 빠르지만, 메모리는 3B가 아니라 전체 크기로 계산해야 한다.",HF+"Qwen/Qwen4-35B-A3B"),
M("open","Alibaba","Qwen3.8-27B","2026-08","27B · 일반(Dense) 구조","Apache 2.0","MoE가 아니라 구조가 단순하다. 파인튜닝과 서빙을 배울 때 다루기 편한 크기.",HF+"Qwen/Qwen3.8-27B"),
M("open","DeepSeek","DeepSeek-V4.1-Flash-1214","2026-12","약 763B 가중치","MIT","라이선스가 가장 자유로운 축에 든다. 이름은 Flash지만 개인 장비용 크기는 아니다.",HF+"deepseek-ai/DeepSeek-V4.1-Flash-1214"),
M("open","Moonshot AI","Kimi K3.1 Pro","2026-11","전체 2.8T, 활성 104B · 컨텍스트 100만","자체 라이선스","공개 모델이 어디까지 커졌는지 보여주는 표본. 받아서 돌리기보다 API로 써볼 모델.",HF+"moonshotai/Kimi-K3.1-Pro"),
M("open","Z.ai","GLM-5.4","2026-12","약 754B · Loop Transformer 구조","자체 라이선스","Z.ai가 처음 적용한 Loop Transformer 구조가 볼거리. 모델 API 사업에 쓰려면 라이선스 조건을 먼저 확인.",HF+"zai-org/GLM-5.4"),
M("open","Z.ai","GLM-5.3-Flash","2026-08","전체 320B, 활성 18B","MIT","희소 어텐션과 선형 어텐션을 섞었다. 22일차에 배운 구조 최적화의 좋은 실전 예.",HF+"zai-org/GLM-5.3-Flash"),
M("open","MiniMax","MiniMax-M3.1-Flash","2026-10","약 220B · 컨텍스트 100만 · 이미지, 영상 입력","자체 라이선스","희소 어텐션, 양자화 인지 학습, 추측 디코딩을 한 번에 넣은 효율 기술 종합 선물 세트.",HF+"MiniMaxAI/MiniMax-M3.1-Flash"),
M("open","Mistral AI","Mistral 5 Nano (미리보기)","2026-12","전체 95B, 활성 6.7B · 컨텍스트 100만","자체 라이선스","GPU 한 장(H100급)에 올라간다. 회사 서버 한 대로 시작할 때 현실적인 후보.",HF+"mistralai/NemoChonk-Nano-95B-A7B-Preview"),
M("open","Mistral AI","Mistral Large 4","2026-10","전체 1T, 활성 약 50B · 컨텍스트 100만","자체 라이선스","유럽산 대형 모델. 데이터 주권이 중요한 고객을 만날 때 떠올릴 선택지.",HF+"mistralai/Mistral-Large-4-1T-A52B"),
M("open","Meta","Muse Spark Open","2026-10-15","전체 816B, 활성 42B","확인 필요","Llama의 자리를 이어받은 Muse 계열의 공개판. 옛 자료의 ‘Meta = Llama’ 설명은 걸러 읽자.","https://en.wikipedia.org/wiki/Muse_Spark"),
M("open","OpenAI","gpt-oss-20b","2025-08","전체 21B, 활성 3.6B","Apache 2.0","나온 지 오래됐지만 자료가 많다. 전용 대화 형식을 지키지 않으면 제대로 동작하지 않는다.",HF+"openai/gpt-oss-20b"),
M("open","LG AI연구원","K-EXAONE 2.0","2026-07","전체 750B, 활성 37B","Apache 2.0","이전 세대의 3배 넘게 커진 국산 대형 모델. 써보려면 서버급 장비가 필요하다.",HF+"LGAI-EXAONE/K-EXAONE-2.0-750B-A37B",1),
M("open","LG AI연구원","EXAONE 4.5 33B","2026-04","33B · 이미지 입력","EXAONE 라이선스","한국어 문서 이해가 강점이라고 내세운다. 상용 사용은 라이선스를 반드시 먼저 확인할 것.",HF+"LGAI-EXAONE/EXAONE-4.5-33B",1),
M("open","SK텔레콤","A.X K2","2026-07","전체 688B, 활성 33B","Apache 2.0","생각 모드를 요청마다 켜고 끌 수 있다. 비용과 품질을 조절하는 연습 대상으로 좋다.",HF+"skt/A.X-K2",1),
M("open","업스테이지","Solar Open 2","2026-07","전체 250B, 활성 15B","Solar 라이선스","국산 대형 공개 모델 중에서는 가벼운 편. 파생 모델에는 Solar 이름을 표시해야 한다.",HF+"upstage/Solar-Open2-250B",1),
M("open","네이버","HyperCLOVA X SEED 32B Think","2025-12","33B · 컨텍스트 12.8만 · 이미지 입력","자체 라이선스","한국어 추론(reasoning)에 초점을 둔 중형 모델. 출시 1년이 지났으니 최신 모델과 꼭 비교하고 고르자.",HF+"naver-hyperclovax/HyperCLOVAX-SEED-Think-32B",1),

M("edge","Google","Gemma 4 E2B / E4B","2026-04","컨텍스트 12.8만 · 이미지, 음성 입력","Apache 2.0","안드로이드 개발자의 1순위 실험 대상. 양자화 인지 학습(QAT) 버전까지 공식으로 제공한다.",HF+"google/gemma-4-E2B-it"),
M("edge","Alibaba","Qwen3.5-0.8B","2026","0.8B · LiteRT-LM용 파일 0.49~1.30GB","Apache 2.0","25일차 Kotlin 앱에 넣어보기 좋은 크기. 지식보다 분류나 추출 같은 좁은 일을 맡기자.",HF+"litert-community/Qwen3.5-0.8B"),
M("edge","Alibaba","Qwen3.5-2B","2026","2B · 컨텍스트 26만","Apache 2.0","시제품과 작업별 파인튜닝용이라고 제조사가 직접 밝힌다. LoRA 연습 상대로 알맞다.",HF+"Qwen/Qwen3.5-2B"),
M("edge","Liquid AI","LFM3-1.7B","2026-10","1.7B · 컨텍스트 25.6만 · 4비트에서 약 1GB","LFM 라이선스","트랜스포머 일변도에서 벗어나 합성곱을 섞었다. 기기용 구조가 어디로 가는지 볼 수 있는 모델.",HF+"LiquidAI/LFM3-1.7B")
];
// 동향: [제목, 설명, 관련 일차]
const TRENDS = [
["컨텍스트 100만 토큰이 흔해졌다","GPT, Claude, Gemini는 물론 Qwen4와 GLM 같은 공개 모델도 지원합니다. 이제 차이는 길이가 아니라 긴 입력에서 정보를 놓치지 않는지, 그 비용을 감당할 수 있는지입니다.",12],
["전체는 크게, 계산은 작게","Qwen4는 35B 중 3B, Mistral 5 Nano는 95B 중 6.7B만 계산합니다. 속도는 빨라졌지만 메모리는 여전히 전체 크기만큼 필요합니다.",22],
["어텐션 자체를 바꾸고 있다","Qwen4, GLM-5.3-Flash, Solar Open 2는 선형 어텐션을 섞고, MiniMax는 희소 어텐션을 씁니다. 긴 컨텍스트에서 어텐션 비용을 줄이려는 방향입니다.",5],
["추측 디코딩이 기본 부품이 됐다","DeepSeek, MiniMax, LFM3, K-EXAONE이 추측 디코딩용 모듈을 직접 배포합니다. 따로 붙이던 가속 기술이 모델에 함께 들어옵니다.",22],
["1~2B 모델도 에이전트를 노린다","LFM3-1.7B는 에이전트용으로 학습됐고 4비트에서 약 1GB입니다. 기기 안에서 툴을 호출하는 앱을 시도할 만해졌습니다.",24],
["‘공개’의 뜻이 제각각이다","Apache 2.0과 MIT가 있는가 하면, 모델을 API로 재판매하는 사업에 별도 조건을 거는 곳도 늘었습니다. 도입 전에 라이선스 원문을 읽어야 합니다.",1]
];
