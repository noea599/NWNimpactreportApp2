# 📊 NWN Impact Report Generator

AI-powered impact report generator for Navigating with Noel Foundation. Upload social media screenshots and get professional, ready-to-use impact reports in seconds.

![NWN Brand](https://img.shields.io/badge/NWN-Learn%20%26%20Earn-D4AF37?style=for-the-badge)
![Powered by Claude](https://img.shields.io/badge/Powered%20by-Claude%20AI-1A365D?style=for-the-badge)

## ✨ Features

- **AI-Powered Analysis**: Claude AI reads your screenshots and extracts key information
- **Multiple Report Types**: Monthly reports, event recaps, alumni compilations, fundraising snapshots
- **Professional Output**: Clean, formatted Markdown reports ready for stakeholders
- **NWN Branded**: Custom design matching NWN's professional brand identity
- **Instant Results**: Generate reports in under a minute

## 🚀 Quick Deploy to Vercel

### Step 1: Get Your Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys
4. Create a new key and copy it

### Step 2: Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/nwn-impact-report-generator&env=ANTHROPIC_API_KEY&envDescription=Your%20Anthropic%20API%20key%20for%20Claude%20AI)

**Or manually:**

1. Push this code to a new GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Add Environment Variable:
   - Name: `ANTHROPIC_API_KEY`
   - Value: Your API key from Step 1
6. Click "Deploy"

### Step 3: You're Live! 🎉

Your app will be available at `https://your-project.vercel.app`

## 💻 Local Development

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/nwn-impact-report-generator.git
cd nwn-impact-report-generator

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 📁 Project Structure

```
nwn-impact-report-generator/
├── app/
│   ├── api/
│   │   └── generate-report/
│   │       └── route.js      # Claude AI integration
│   ├── globals.css           # NWN-branded styles
│   ├── layout.jsx            # App layout
│   └── page.jsx              # Main form & UI
├── public/                   # Static assets
├── .env.example              # Environment template
├── next.config.js            # Next.js config
├── package.json              # Dependencies
├── postcss.config.js         # PostCSS config
├── tailwind.config.js        # Tailwind with NWN colors
└── README.md                 # This file
```

## 🎨 Brand Colors

| Color | Hex | Usage |
|-------|-----|-------|
| NWN Gold | `#D4AF37` | Primary accent, buttons, highlights |
| NWN Navy | `#1A365D` | Headers, text, backgrounds |
| NWN Cream | `#FDF8E8` | Secondary backgrounds |

## 💰 Cost Estimation

Claude API pricing (approximate):
- **Input**: ~$3 per million tokens
- **Output**: ~$15 per million tokens
- **Per Report**: ~$0.01-0.05 depending on images and report length

With moderate usage (50 reports/month), expect ~$2-3/month in API costs.

## 🔒 Security Notes

- API key is stored securely in Vercel environment variables
- Never commit your `.env.local` file
- API key is never exposed to the browser

## 📝 Report Types

| Type | Best For | Recommended Screenshots |
|------|----------|------------------------|
| Monthly/Quarterly | Board meetings, annual reports | 10-20 posts |
| Event Recap | Post-event summaries | 5-10 posts |
| Alumni Success | Donor updates, success stories | 3-8 posts |
| Fundraising Snapshot | Quick donor communications | 2-4 posts |

## 🛠️ Customization

### Modify Report Style

Edit the system prompt in `/app/api/generate-report/route.js` to change:
- Report format and sections
- Tone and voice
- Specific metrics to extract

### Update Branding

Edit `/tailwind.config.js` to update:
- Brand colors
- Fonts
- Component styling

## 📞 Support

For issues or questions:
- Create an issue in this repository
- Contact: [Your contact info]

---

**Navigating with Noel Foundation**  
*Learn & Earn • Building Sustainability • 100% Track Record*
