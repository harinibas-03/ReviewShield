// MockDataService.js
// Provides realistic generated data for ReviewShield platform simulations

// Sample names and review contents for realistic mock data
const MOCK_CONSUMERS = [
  "Aarav Mehta", "Priya Sharma", "Rohan Das", "Ananya Iyer", "Karan Patel", 
  "Sneha Reddy", "Amit Verma", "Divya Nair", "Siddharth Rao", "Aditi Joshi",
  "Vikram Singh", "Nisha Gupta", "Rahul Kapoor", "Pooja Malhotra", "Varun Sen"
];

const MOCK_BUSINESSES = [
  { id: "B-101", name: "Apex Electronics", category: "Electronics" },
  { id: "B-102", name: "Nova Apparel", category: "Fashion" },
  { id: "B-103", name: "Sprout Groceries", category: "Groceries" },
  { id: "B-104", name: "FitLife Equipment", category: "Fitness" },
  { id: "B-105", name: "Glow Beauty Tech", category: "Cosmetics" }
];

const GENUINE_REVIEWS = [
  "The battery life is decent, lasts about a day with moderate use. The screen is clear and responsive, although the build quality feels a bit plastic-y. Overall, a solid budget purchase.",
  "Decent fit, but the fabric is slightly thinner than I expected from the pictures. It survived the first wash fine, no shrinking. Will update if it wears out too quickly.",
  "Arrived on time and packaging was intact. It does exactly what it says in the description. Setup was straightforward, but the instruction manual is written in very small font.",
  "I have been using this gym equipment for two weeks now. It is heavy-duty and stable, but it took me nearly two hours to assemble it. The tools provided were barely adequate.",
  "A nice daily moisturizer. It has a mild scent and absorbs quickly without feeling greasy. Did not cause any breakouts on my sensitive skin. A bit pricey but worth it."
];

const SUSPICIOUS_REVIEWS = [
  "This is literally the best product in the world!!! Highly recommend to everyone, buy it now without thinking twice! Incredible quality and fastest shipping ever!!!",
  "I bought this and it completely changed my life! Amazing, fantastic, wonderful item. The seller is an absolute angel. Five stars are not enough, I want to give ten!",
  "A highly professional item that has outstanding features and provides top-tier satisfaction. The superiority of this brand is unmatched in every single category.",
  "Do not buy from any other store, this is the only authentic brand. The packaging was absolute gold and the results are instant. Incredible, superb, perfect!",
  "Absolutely outstanding performance! It is a masterpiece of design. I bought five more for my family members. Truly a blessed purchase, support this seller!"
];

const FAKE_REVIEWS = [
  "Super fast delivery. Best product ever. Works perfectly. Very cheap price. Buy this product now. Best ever best ever best ever.",
  "Excellent quality product, I am very happy with my purchase. Highly recommended. Fast shipping, neat packing. Five stars all the way!",
  "Worst product ever do not buy trash item broke in one day waste of money scam seller fake reviews do not trust.",
  "Very good product. Nice color. Works well. 100% recommended. Thanks seller. A+++++",
  "This is a premium product with exceptional qualities. I am writing this to express my absolute delight. Totally worth every single penny."
];

export const MockDataService = {
  // Generate random item from array
  randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  // Helper to generate a date within the last N days
  getRandomDate(daysAgo = 30) {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
    return date.toISOString().split("T")[0];
  },

  // Generate individual review prediction details
  analyzeSingleReview(text, source = "Amazon") {
    const textLower = text.toLowerCase();
    
    // Simple heuristic detection simulation
    let aiProb = 15;
    let humanProb = 85;
    let perplexity = 124.5;
    let burstiness = 4.2;
    let trustScore = 88;
    let sentiment = "Neutral";
    let sentimentScore = 0.1;
    let verdict = "genuine";
    let reasons = [];

    // Check for spam indicators
    const superlativeCount = (textLower.match(/(best|amazing|incredible|perfect|changed my life|superb|magnificent|masterpiece|scam|trash|worst|waste)/g) || []).length;
    const exclamationCount = (text.match(/!/g) || []).length;
    const allCapsCount = text.split(" ").filter(w => w === w.toUpperCase() && w.length > 2).length;

    if (superlativeCount >= 3 || exclamationCount >= 4 || allCapsCount >= 2) {
      verdict = "fake";
      trustScore = Math.floor(Math.random() * 25) + 5;
      aiProb = Math.floor(Math.random() * 20) + 75;
      humanProb = 100 - aiProb;
      perplexity = Math.floor(Math.random() * 20) + 12; // lower complexity
      burstiness = Math.floor(Math.random() * 3) + 8; // high burstiness
      reasons = [
        "Linguistic style matches repetitive templates (94% confidence).",
        "High frequency of extreme superlatives and exclamations.",
        "Syntactic patterns indicate high probability of LLM text generation (low perplexity).",
        "Stylistic distance is close to known fake campaigns targeting this category."
      ];
    } else if (superlativeCount >= 1 || exclamationCount >= 2) {
      verdict = "suspicious";
      trustScore = Math.floor(Math.random() * 30) + 35;
      aiProb = Math.floor(Math.random() * 30) + 40;
      humanProb = 100 - aiProb;
      perplexity = Math.floor(Math.random() * 40) + 40;
      burstiness = Math.floor(Math.random() * 4) + 5;
      reasons = [
        "Unusually high repetition of general praise words without product specifics.",
        "Review submitted within short interval of other reviews.",
        "Moderate probability of template-assisted writing or spinner bots."
      ];
    } else {
      verdict = "genuine";
      trustScore = Math.floor(Math.random() * 25) + 75;
      aiProb = Math.floor(Math.random() * 15) + 5;
      humanProb = 100 - aiProb;
      perplexity = Math.floor(Math.random() * 100) + 110;
      burstiness = Math.floor(Math.random() * 3) + 1;
      reasons = [
        "Natural sentence structure variations with high linguistic complexity.",
        "Specific nouns, context, and pros/cons mentioned in text.",
        "Review behavior patterns correspond to verified user templates."
      ];
    }

    // Determine Sentiment
    const posCount = (textLower.match(/(good|nice|best|great|love|amazing|excellent|perfect|happy|fine|wonderful)/g) || []).length;
    const negCount = (textLower.match(/(bad|worst|trash|waste|broke|poor|scam|hate|disappointed|slow|thin)/g) || []).length;
    
    if (posCount > negCount) {
      sentiment = "Positive";
      sentimentScore = Math.min(1.0, 0.2 + (posCount - negCount) * 0.2);
    } else if (negCount > posCount) {
      sentiment = "Negative";
      sentimentScore = Math.max(-1.0, -0.2 - (negCount - posCount) * 0.2);
    } else {
      sentiment = "Neutral";
      sentimentScore = 0.0;
    }

    return {
      text,
      source,
      trustScore,
      aiScore: aiProb,
      humanProbability: humanProb,
      perplexityScore: perplexity,
      burstinessScore: burstiness,
      sentiment,
      sentimentScore,
      verdict,
      reasons,
      date: new Date().toISOString().split("T")[0]
    };
  },

  // Generate an array of mock reviews
  getReviewsList(count = 50) {
    const list = [];
    const sources = ["Amazon", "Flipkart", "Meesho", "Google Play", "App Store"];
    
    for (let i = 0; i < count; i++) {
      const source = this.randomItem(sources);
      let text = "";
      const rand = Math.random();
      let presetVerdict = "genuine";
      
      if (rand < 0.55) {
        text = this.randomItem(GENUINE_REVIEWS);
        presetVerdict = "genuine";
      } else if (rand < 0.8) {
        text = this.randomItem(SUSPICIOUS_REVIEWS);
        presetVerdict = "suspicious";
      } else {
        text = this.randomItem(FAKE_REVIEWS);
        presetVerdict = "fake";
      }

      // Add slight randomness to text length or content
      text += (Math.random() > 0.7 ? " Overall recommended." : "");

      const analysis = this.analyzeSingleReview(text, source);
      analysis.id = `RV-${String(1000 + i).substring(1)}`;
      analysis.author = this.randomItem(MOCK_CONSUMERS);
      analysis.business = this.randomItem(MOCK_BUSINESSES);
      analysis.date = this.getRandomDate(45); // up to 45 days ago
      
      list.push(analysis);
    }
    
    // Sort by date desc
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  // GNN Graph Data Generation
  getGNNGraphData() {
    const nodes = [];
    const edges = [];

    // Add Businesses
    MOCK_BUSINESSES.forEach(b => {
      nodes.push({
        id: b.id,
        label: b.name,
        type: "business",
        status: "genuine",
        category: b.category,
        radius: 20
      });
    });

    // Generate Reviewers
    // Fake Reviewer Cluster (coordinated target)
    const fakeReviewers = [
      { id: "R-501", name: "Bot Account A" },
      { id: "R-502", name: "Bot Account B" },
      { id: "R-503", name: "Bot Account C" },
      { id: "R-504", name: "Bot Account D" },
      { id: "R-505", name: "Bot Account E" }
    ];

    fakeReviewers.forEach(r => {
      nodes.push({
        id: r.id,
        label: r.name,
        type: "reviewer",
        status: "fake",
        influenceScore: 92,
        radius: 12
      });

      // Target Apex Electronics (B-101) & Nova Apparel (B-102)
      edges.push({ source: r.id, target: "B-101", type: "target_coordination", weight: 0.9 });
      edges.push({ source: r.id, target: "B-102", type: "target_coordination", weight: 0.8 });
    });

    // Connect the fake reviewers together (similar timing & writing style)
    for (let i = 0; i < fakeReviewers.length; i++) {
      for (let j = i + 1; j < fakeReviewers.length; j++) {
        edges.push({
          source: fakeReviewers[i].id,
          target: fakeReviewers[j].id,
          type: "style_similarity",
          weight: 0.95
        });
        edges.push({
          source: fakeReviewers[i].id,
          target: fakeReviewers[j].id,
          type: "timing_similarity",
          weight: 0.98
        });
      }
    }

    // Suspicious Reviewers (some coordination/spam patterns)
    const suspiciousReviewers = [
      { id: "R-601", name: "Reviewer Spotter" },
      { id: "R-602", name: "Promo Hunter" },
      { id: "R-603", name: "Bulk Star" }
    ];

    suspiciousReviewers.forEach(r => {
      nodes.push({
        id: r.id,
        label: r.name,
        type: "reviewer",
        status: "suspicious",
        influenceScore: 54,
        radius: 12
      });

      // Target FitLife Equipment (B-104)
      edges.push({ source: r.id, target: "B-104", type: "target_coordination", weight: 0.65 });
    });

    edges.push({ source: "R-601", target: "R-602", type: "timing_similarity", weight: 0.72 });
    edges.push({ source: "R-602", target: "R-603", type: "style_similarity", weight: 0.68 });

    // Genuine Reviewers
    const genuineReviewers = [
      { id: "R-701", name: "Rahul Sharma" },
      { id: "R-702", name: "Sarah Connor" },
      { id: "R-703", name: "David Miller" },
      { id: "R-704", name: "Elena Petrova" },
      { id: "R-705", name: "Kenji Sato" }
    ];

    genuineReviewers.forEach((r, idx) => {
      nodes.push({
        id: r.id,
        label: r.name,
        type: "reviewer",
        status: "genuine",
        influenceScore: 12,
        radius: 10
      });

      // Distribute targeting across businesses
      const targetBiz = MOCK_BUSINESSES[idx % MOCK_BUSINESSES.length].id;
      edges.push({ source: r.id, target: targetBiz, type: "target_coordination", weight: 0.2 });
    });

    return { nodes, edges };
  },

  // NLP Analytics Data
  getNLPAnalyticsData() {
    // Word frequencies
    const wordCloud = [
      { word: "amazing", freq: 128, sentiment: "positive", isSuspicious: true },
      { word: "worst", freq: 94, sentiment: "negative", isSuspicious: true },
      { word: "fake", freq: 87, sentiment: "negative", isSuspicious: true },
      { word: "genuine", freq: 76, sentiment: "positive", isSuspicious: false },
      { word: "scam", freq: 65, sentiment: "negative", isSuspicious: true },
      { word: "excellent", freq: 61, sentiment: "positive", isSuspicious: false },
      { word: "broken", freq: 58, sentiment: "negative", isSuspicious: false },
      { word: "perfect", freq: 52, sentiment: "positive", isSuspicious: true },
      { word: "cheap quality", freq: 49, sentiment: "negative", isSuspicious: true },
      { word: "recommend", freq: 45, sentiment: "positive", isSuspicious: false },
      { word: "changed life", freq: 38, sentiment: "positive", isSuspicious: true },
      { word: "best best", freq: 35, sentiment: "positive", isSuspicious: true },
    ];

    // Language Detection counts
    const languages = [
      { name: "English", value: 82, color: "#4F46E5" },
      { name: "Hindi", value: 12, color: "#06B6D4" },
      { name: "Kannada", value: 6, color: "#10B981" }
    ];

    // Topic modeling counts
    const topics = [
      { topic: "Product Quality", count: 342, genuinePct: 75, suspiciousPct: 15, fakePct: 10 },
      { topic: "Delivery Speed", count: 218, genuinePct: 82, suspiciousPct: 12, fakePct: 6 },
      { topic: "Customer Support", count: 187, genuinePct: 54, suspiciousPct: 22, fakePct: 24 },
      { topic: "Pricing & Deals", count: 156, genuinePct: 61, suspiciousPct: 19, fakePct: 20 },
      { topic: "Packaging Details", count: 94, genuinePct: 89, suspiciousPct: 7, fakePct: 4 }
    ];

    // BERT Semantic Similarity Matrix (5x5 matrix simulation)
    const reviewsToCompare = [
      "Review A: Best product ever perfect buy!",
      "Review B: Incredible product ever best buy!",
      "Review C: Works fine, normal shipping.",
      "Review D: Absolutely perfect item, best purchase.",
      "Review E: Decent quality but arrived damaged."
    ];
    
    // Similarity matrix grid
    const similarityMatrix = [
      { x: "Review A", y: "Review A", value: 1.0 },
      { x: "Review A", y: "Review B", value: 0.94 },
      { x: "Review A", y: "Review C", value: 0.12 },
      { x: "Review A", y: "Review D", value: 0.88 },
      { x: "Review A", y: "Review E", value: 0.05 },

      { x: "Review B", y: "Review A", value: 0.94 },
      { x: "Review B", y: "Review B", value: 1.0 },
      { x: "Review B", y: "Review C", value: 0.15 },
      { x: "Review B", y: "Review D", value: 0.85 },
      { x: "Review B", y: "Review E", value: 0.08 },

      { x: "Review C", y: "Review A", value: 0.12 },
      { x: "Review C", y: "Review B", value: 0.15 },
      { x: "Review C", y: "Review C", value: 1.0 },
      { x: "Review C", y: "Review D", value: 0.18 },
      { x: "Review C", y: "Review E", value: 0.44 },

      { x: "Review D", y: "Review A", value: 0.88 },
      { x: "Review D", y: "Review B", value: 0.85 },
      { x: "Review D", y: "Review C", value: 0.18 },
      { x: "Review D", y: "Review D", value: 1.0 },
      { x: "Review D", y: "Review E", value: 0.10 },

      { x: "Review E", y: "Review A", value: 0.05 },
      { x: "Review E", y: "Review B", value: 0.08 },
      { x: "Review E", y: "Review C", value: 0.44 },
      { x: "Review E", y: "Review D", value: 0.10 },
      { x: "Review E", y: "Review E", value: 1.0 }
    ];

    return { wordCloud, languages, topics, reviewsToCompare, similarityMatrix };
  },

  // Model & Cloud Infrastructure metrics
  getAdminMonitoringData() {
    const cloudLatency = [
      { time: "00:00", requests: 240, latency: 45, cpu: 22 },
      { time: "04:00", requests: 120, latency: 38, cpu: 18 },
      { time: "08:00", requests: 480, latency: 62, cpu: 35 },
      { time: "12:00", requests: 890, latency: 88, cpu: 54 },
      { time: "16:00", requests: 720, latency: 71, cpu: 46 },
      { time: "20:00", requests: 560, latency: 55, cpu: 32 }
    ];

    const modelMetrics = [
      { metric: "Accuracy", value: 94.2, status: "stable" },
      { metric: "Precision", value: 91.8, status: "stable" },
      { metric: "Recall", value: 89.5, status: "stable" },
      { metric: "F1 Score", value: 90.6, status: "stable" },
      { metric: "AUC-ROC", value: 96.1, status: "stable" }
    ];

    const auditLogs = [
      { id: "L-901", user: "system_cron", action: "Retrained BERT ensemble", status: "success", timestamp: "2026-06-25 04:00:00" },
      { id: "L-902", user: "admin@reviewshield.ai", action: "Uploaded amazon_reviews_2026_q2.csv", status: "success", timestamp: "2026-06-24 16:32:15" },
      { id: "L-903", user: "system_auth", action: "Role update: user R-601 flagged", status: "warning", timestamp: "2026-06-24 12:10:44" },
      { id: "L-904", user: "api_gateway", action: "Throttled consumer IP 192.168.1.144", status: "blocked", timestamp: "2026-06-24 09:15:32" },
      { id: "L-905", user: "admin@reviewshield.ai", action: "Configured AWS Cloud DB replication", status: "success", timestamp: "2026-06-23 18:22:04" }
    ];

    const modelHistory = [
      { version: "v3.2.1", algo: "BERT + XGBoost Ensemble", date: "2026-06-01", size: "84,500", acc: "94.2%", status: "active" },
      { version: "v3.1.0", algo: "RoBERTa + Random Forest", date: "2026-05-01", size: "72,000", acc: "92.1%", status: "retired" },
      { version: "v3.0.0", algo: "DistilBERT Text Classifier", date: "2026-04-01", size: "60,000", acc: "89.8%", status: "retired" }
    ];

    return { cloudLatency, modelMetrics, auditLogs, modelHistory };
  },

  // Business overview metrics
  getBusinessStats() {
    const monthlyTrends = [
      { month: "Jan", genuine: 420, suspicious: 180, fake: 80, total: 680 },
      { month: "Feb", genuine: 560, suspicious: 220, fake: 120, total: 900 },
      { month: "Mar", genuine: 610, suspicious: 190, fake: 90, total: 890 },
      { month: "Apr", genuine: 480, suspicious: 310, fake: 150, total: 940 },
      { month: "May", genuine: 740, suspicious: 250, fake: 110, total: 1100 },
      { month: "Jun", genuine: 890, suspicious: 290, fake: 180, total: 1360 }
    ];

    const productTargets = [
      { id: "P-01", name: "Apex Smart Watch v4", category: "Electronics", totalReviews: 245, fakeCount: 84, growthRate: 18.2 },
      { id: "P-02", name: "Nova Premium Slim Jeans", category: "Fashion", totalReviews: 180, fakeCount: 42, growthRate: 5.4 },
      { id: "P-03", name: "FitLife Rubber Dumbbells", category: "Fitness", totalReviews: 120, fakeCount: 31, growthRate: -1.2 },
      { id: "P-04", name: "Sprout Organic Almond Milk", category: "Groceries", totalReviews: 320, fakeCount: 12, growthRate: 0.5 },
      { id: "P-05", name: "Glow Skin Rejuvenator Cream", category: "Cosmetics", totalReviews: 95, fakeCount: 38, growthRate: 32.4 }
    ];

    return { monthlyTrends, productTargets };
  }
};
