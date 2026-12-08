import type { DataTableBlock } from "@dilm/shared-types";

type TabTables = {
  eyebrow: string;
  title: string;
  description: string;
  tables: DataTableBlock["tables"];
};

export const INVESTOR_TABLES = {
  "financial-highlights": {
    eyebrow: "FINANCIAL HIGHLIGHTS",
    title: "Key Financial Highlights",
    description:
      "Explore our key financial performance and indicators across reporting periods.",
    tables: [
      {
        title: "Consolidated Income Statement",
        columns: [
          {
            header: "",
          },
          {
            header: "2025",
            alignRight: true,
          },
          {
            header: "2024",
            alignRight: true,
          },
          {
            header: "2023",
            alignRight: true,
          },
          {
            header: "2022",
            alignRight: true,
          },
          {
            header: "2021",
            alignRight: true,
          },
        ],
        rows: [
          {
            label: "Revenue",
            cells: [
              {
                value: "8,420",
              },
              {
                value: "7,860",
              },
              {
                value: "7,250",
              },
              {
                value: "6,680",
              },
              {
                value: "5,940",
              },
            ],
          },
          {
            label: "Gross Profit",
            cells: [
              {
                value: "1,685",
              },
              {
                value: "1,530",
              },
              {
                value: "1,390",
              },
              {
                value: "1,245",
              },
              {
                value: "1,080",
              },
            ],
          },
          {
            label: "Operating Profit",
            cells: [
              {
                value: "925",
              },
              {
                value: "810",
              },
              {
                value: "735",
              },
              {
                value: "650",
              },
              {
                value: "540",
              },
            ],
          },
          {
            label: "Profit Before Tax",
            cells: [
              {
                value: "815",
              },
              {
                value: "720",
              },
              {
                value: "645",
              },
              {
                value: "565",
              },
              {
                value: "470",
              },
            ],
          },
          {
            label: "Net Profit",
            cells: [
              {
                value: "625",
              },
              {
                value: "550",
              },
              {
                value: "490",
              },
              {
                value: "425",
              },
              {
                value: "350",
              },
            ],
          },
          {
            label: "EBITDA",
            cells: [
              {
                value: "1,120",
              },
              {
                value: "1,005",
              },
              {
                value: "910",
              },
              {
                value: "805",
              },
              {
                value: "685",
              },
            ],
          },
        ],
        highlightLabels: true,
      },
      {
        title: "Consolidated Financial Position",
        columns: [
          {
            header: "",
          },
          {
            header: "2025",
            alignRight: true,
          },
          {
            header: "2024",
            alignRight: true,
          },
          {
            header: "2023",
            alignRight: true,
          },
          {
            header: "2022",
            alignRight: true,
          },
          {
            header: "2021",
            alignRight: true,
          },
        ],
        rows: [
          {
            label: "Current Assets",
            cells: [
              {
                value: "4,350",
              },
              {
                value: "4,020",
              },
              {
                value: "3,680",
              },
              {
                value: "3,320",
              },
              {
                value: "2,980",
              },
            ],
          },
          {
            label: "Non-current Assets",
            cells: [
              {
                value: "3,180",
              },
              {
                value: "2,950",
              },
              {
                value: "2,760",
              },
              {
                value: "2,540",
              },
              {
                value: "2,320",
              },
            ],
          },
          {
            label: "Total Assets",
            cells: [
              {
                value: "7,530",
              },
              {
                value: "6,970",
              },
              {
                value: "6,440",
              },
              {
                value: "5,860",
              },
              {
                value: "5,300",
              },
            ],
          },
          {
            label: "Current Liabilities",
            cells: [
              {
                value: "2,260",
              },
              {
                value: "2,120",
              },
              {
                value: "1,980",
              },
              {
                value: "1,820",
              },
              {
                value: "1,690",
              },
            ],
          },
          {
            label: "Non-current Liabilities",
            cells: [
              {
                value: "1,470",
              },
              {
                value: "1,360",
              },
              {
                value: "1,280",
              },
              {
                value: "1,190",
              },
              {
                value: "1,110",
              },
            ],
          },
          {
            label: "Total Liabilities",
            cells: [
              {
                value: "3,730",
              },
              {
                value: "3,480",
              },
              {
                value: "3,260",
              },
              {
                value: "3,010",
              },
              {
                value: "2,800",
              },
            ],
          },
          {
            label: "Total Equity",
            cells: [
              {
                value: "3,800",
              },
              {
                value: "3,490",
              },
              {
                value: "3,180",
              },
              {
                value: "2,850",
              },
              {
                value: "2,500",
              },
            ],
          },
        ],
        highlightLabels: true,
      },
      {
        title: "Consolidated Financial Ratios",
        columns: [
          {
            header: "",
          },
          {
            header: "2025",
            alignRight: true,
          },
          {
            header: "2024",
            alignRight: true,
          },
          {
            header: "2023",
            alignRight: true,
          },
          {
            header: "2022",
            alignRight: true,
          },
          {
            header: "2021",
            alignRight: true,
          },
        ],
        rows: [
          {
            label: "Revenue Growth",
            cells: [
              {
                value: "7.1%",
              },
              {
                value: "8.4%",
              },
              {
                value: "8.5%",
              },
              {
                value: "12.5%",
              },
              {
                value: "9.2%",
              },
            ],
          },
          {
            label: "Gross Profit Margin",
            cells: [
              {
                value: "20.0%",
              },
              {
                value: "19.5%",
              },
              {
                value: "19.2%",
              },
              {
                value: "18.6%",
              },
              {
                value: "18.2%",
              },
            ],
          },
          {
            label: "Operating Profit Margin",
            cells: [
              {
                value: "11.0%",
              },
              {
                value: "10.3%",
              },
              {
                value: "10.1%",
              },
              {
                value: "9.7%",
              },
              {
                value: "9.1%",
              },
            ],
          },
          {
            label: "Net Profit Margin",
            cells: [
              {
                value: "7.4%",
              },
              {
                value: "7.0%",
              },
              {
                value: "6.8%",
              },
              {
                value: "6.4%",
              },
              {
                value: "5.9%",
              },
            ],
          },
          {
            label: "Current Ratio",
            cells: [
              {
                value: "1.92x",
              },
              {
                value: "1.90x",
              },
              {
                value: "1.86x",
              },
              {
                value: "1.82x",
              },
              {
                value: "1.76x",
              },
            ],
          },
          {
            label: "Debt to Equity Ratio",
            cells: [
              {
                value: "0.98x",
              },
              {
                value: "1.00x",
              },
              {
                value: "1.03x",
              },
              {
                value: "1.06x",
              },
              {
                value: "1.12x",
              },
            ],
          },
          {
            label: "Return on Assets",
            cells: [
              {
                value: "8.3%",
              },
              {
                value: "7.9%",
              },
              {
                value: "7.6%",
              },
              {
                value: "7.3%",
              },
              {
                value: "6.6%",
              },
            ],
          },
          {
            label: "Return on Equity",
            cells: [
              {
                value: "16.4%",
              },
              {
                value: "15.8%",
              },
              {
                value: "15.4%",
              },
              {
                value: "14.9%",
              },
              {
                value: "14.0%",
              },
            ],
          },
        ],
        highlightLabels: true,
      },
    ],
  },
  dividend: {
    eyebrow: "DIVIDEND",
    title: "Dividend Information",
    description:
      "Explore our dividend history and distributions across reporting periods.",
    tables: [
      {
        columns: [
          {
            header: "Payment Year",
            width: 95,
          },
          {
            header: "Previous Year Net Profit (IDR)",
            width: 177,
          },
          {
            header: "Cash Dividend per Share (IDR)",
            width: 137,
          },
          {
            header: "Total Shares",
            width: 157,
          },
          {
            header: "Dividend Paid (IDR)",
            width: 169,
          },
          {
            header: "Payout Ratio (%)",
            width: 100,
          },
        ],
        rows: [
          {
            label: "2026",
            cells: [
              {
                value: "149,450,919,250",
              },
              {
                value: "31",
              },
              {
                value: "1,464,688,800*",
              },
              {
                value: "45,405,352,800",
              },
              {
                value: "30",
              },
            ],
          },
          {
            label: "2025",
            cells: [
              {
                value: "217,715,000,000",
              },
              {
                value: "45",
              },
              {
                value: "1,464,688,800*",
              },
              {
                value: "65,910,996,000",
              },
              {
                value: "31",
              },
            ],
          },
          {
            label: "2024",
            cells: [
              {
                value: "160,943,000,000",
              },
              {
                value: "35",
              },
              {
                value: "1,489,863,100*",
              },
              {
                value: "52,145,208,500",
              },
              {
                value: "32",
              },
            ],
          },
          {
            label: "2023",
            cells: [
              {
                value: "321,011,766,825",
              },
              {
                value: "50",
              },
              {
                value: "1,554,851,000*",
              },
              {
                value: "77,742,550,000",
              },
              {
                value: "36",
              },
            ],
          },
          {
            label: "2022\nInterim",
            cells: [
              {
                value: "—",
              },
              {
                value: "25",
              },
              {
                value: "1,554,851,000*",
              },
              {
                value: "38,871,275,000",
              },
              {
                value: "—",
              },
            ],
          },
          {
            label: "2022",
            cells: [
              {
                value: "279,627,032,145",
              },
              {
                value: "50",
              },
              {
                value: "1,554,851,000*",
              },
              {
                value: "77,742,550,000",
              },
              {
                value: "39",
              },
            ],
          },
          {
            label: "2021\nInterim",
            cells: [
              {
                value: "—",
              },
              {
                value: "20",
              },
              {
                value: "1,554,851,000*",
              },
              {
                value: "31,097,020,000",
              },
              {
                value: "—",
              },
            ],
          },
          {
            label: "2021",
            cells: [
              {
                value: "75,217,028,898",
              },
              {
                value: "15",
              },
              {
                value: "1,531,503,000*",
              },
              {
                value: "22,972,545,000",
              },
              {
                value: "31",
              },
            ],
          },
          {
            label: "2020",
            cells: [
              {
                value: "180,563,412,529",
              },
              {
                value: "35",
              },
              {
                value: "1,531,503,000*",
              },
              {
                value: "53,602,605,000",
              },
              {
                value: "30",
              },
            ],
          },
          {
            label: "2019",
            cells: [
              {
                value: "200,335,912,794",
              },
              {
                value: "40",
              },
              {
                value: "1,536,662,000*",
              },
              {
                value: "61,466,480,000",
              },
              {
                value: "31",
              },
            ],
          },
          {
            label: "2018",
            cells: [
              {
                value: "149,897,676,010",
              },
              {
                value: "30",
              },
              {
                value: "1,512,662,000*",
              },
              {
                value: "45,379,860,000",
              },
              {
                value: "30",
              },
            ],
          },
        ],
        compact: true,
      },
    ],
  },
  bonds: {
    eyebrow: "BONDS",
    title: "Bond Information",
    description:
      "Access bond issuance information, including principal amounts, coupon rates, ratings, tenors, and maturity dates.",
    tables: [
      {
        columns: [
          {
            header: "Bond",
            width: 320,
          },
          {
            header: "Issued Year",
            width: 120,
          },
          {
            header: "Amount (IDR B)",
            width: 180,
          },
          {
            header: "Coupon",
            width: 140,
          },
          {
            header: "Rating",
            width: 106,
          },
          {
            header: "Tenor (yrs)",
            width: 120,
          },
          {
            header: "Maturity Date",
            width: 144,
          },
        ],
        rows: [
          {
            label: "Lautan Luas Bond I",
            cells: [
              {
                value: "2000",
              },
              {
                value: "IDR 100 B",
              },
              {
                value: "A: 16.75%\nB: 20.00%",
              },
              {
                value: "A",
              },
              {
                value: "5",
              },
              {
                value: "29 Jun 2005",
              },
            ],
          },
          {
            label: "Lautan Luas Bond II",
            cells: [
              {
                value: "2003",
              },
              {
                value: "IDR 300 B",
              },
              {
                value: "A: 14.25%\nB: 17.50%",
              },
              {
                value: "A-",
              },
              {
                value: "5",
              },
              {
                value: "24 Jun 2008",
              },
            ],
          },
          {
            label: "Lautan Luas Bond III",
            cells: [
              {
                value: "2008",
              },
              {
                value: "IDR 500 B",
              },
              {
                value: "11.65%",
              },
              {
                value: "A-",
              },
              {
                value: "5",
              },
              {
                value: "26 Mar 2013",
              },
            ],
          },
          {
            label: "Lautan Luas Shelf Registration Bonds I year 2013",
            cells: [
              {
                value: "2013",
              },
              {
                value: "IDR 700 B",
              },
              {
                value: "9.75%",
              },
              {
                value: "A-",
              },
              {
                value: "5",
              },
              {
                value: "19 Jun 2018",
              },
            ],
          },
          {
            label: "Lautan Luas Shelf Registration Bonds II Phase I year 2017",
            cells: [
              {
                value: "2017",
              },
              {
                value: "IDR 200 B",
              },
              {
                value: "10.50%",
              },
              {
                value: "A",
              },
              {
                value: "5",
              },
              {
                value: "21 Jun 2022",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds II Phase II year 2017 Series A",
            cells: [
              {
                value: "2017",
              },
              {
                value: "IDR 364.5 B",
              },
              {
                value: "9.00%",
              },
              {
                value: "A-",
              },
              {
                value: "3",
              },
              {
                value: "28 Nov 2020",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds II Phase II year 2017 Series B",
            cells: [
              {
                value: "2017",
              },
              {
                value: "IDR 285.5 B",
              },
              {
                value: "10.00%",
              },
              {
                value: "A",
              },
              {
                value: "5",
              },
              {
                value: "28 Nov 2022",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds III Phase I year 2020 Series A",
            cells: [
              {
                value: "2020",
              },
              {
                value: "IDR 181.55 B",
              },
              {
                value: "10.25%",
              },
              {
                value: "A",
              },
              {
                value: "3",
              },
              {
                value: "21 Jul 2023",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds III Phase I year 2020 Series B",
            cells: [
              {
                value: "2020",
              },
              {
                value: "IDR 105.2 B",
              },
              {
                value: "10.50%",
              },
              {
                value: "A",
              },
              {
                value: "5",
              },
              {
                value: "21 Jul 2025",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds III Phase II year 2021 Series A",
            cells: [
              {
                value: "2021",
              },
              {
                value: "IDR 315 B",
              },
              {
                value: "9.00%",
              },
              {
                value: "A",
              },
              {
                value: "3",
              },
              {
                value: "12 Nov 2024",
              },
            ],
          },
          {
            label:
              "Lautan Luas Shelf Registration Bonds III Phase II year 2021 Series B",
            cells: [
              {
                value: "2021",
              },
              {
                value: "IDR 135 B",
              },
              {
                value: "9.75%",
              },
              {
                value: "A",
              },
              {
                value: "5",
              },
              {
                value: "12 Nov 2026",
              },
            ],
          },
          {
            label: "Lautan Luas Shelf Registration Bonds IV Phase I year 2024",
            cells: [
              {
                value: "2024",
              },
              {
                value: "IDR 285.5 B",
              },
              {
                value: "8.75%",
              },
              {
                value: "A",
              },
              {
                value: "3",
              },
              {
                value: "04 Jul 2027",
              },
            ],
          },
        ],
      },
    ],
  },
  stocks: {
    eyebrow: "STOCK INFORMATION",
    title: "Stock Information",
    description:
      "Explore key information and historical data related to our shares and stock performance.",
    tables: [
      {
        title: "Stock Performance",
        columns: [
          {
            header: "Year",
            width: 100,
          },
          {
            header: "Opening Price",
            width: 147,
          },
          {
            header: "Highest Price",
            width: 147,
          },
          {
            header: "Lowest Price",
            width: 147,
          },
          {
            header: "Closing Price",
            width: 147,
          },
          {
            header: "Volume",
            width: 147,
          },
        ],
        rows: [
          {
            label: "2025",
            cells: [
              {
                value: "IDR 1,240",
              },
              {
                value: "IDR 1,580",
              },
              {
                value: "IDR 1,180",
              },
              {
                value: "IDR 1,520",
              },
              {
                value: "425.6 M",
              },
            ],
          },
          {
            label: "2024",
            cells: [
              {
                value: "IDR 1,080",
              },
              {
                value: "IDR 1,360",
              },
              {
                value: "IDR 1,020",
              },
              {
                value: "IDR 1,240",
              },
              {
                value: "382.4 M",
              },
            ],
          },
          {
            label: "2023",
            cells: [
              {
                value: "IDR 980",
              },
              {
                value: "IDR 1,180",
              },
              {
                value: "IDR 920",
              },
              {
                value: "IDR 1,080",
              },
              {
                value: "345.8 M",
              },
            ],
          },
          {
            label: "2022",
            cells: [
              {
                value: "IDR 860",
              },
              {
                value: "IDR 1,050",
              },
              {
                value: "IDR 810",
              },
              {
                value: "IDR 980",
              },
              {
                value: "318.2 M",
              },
            ],
          },
          {
            label: "2021",
            cells: [
              {
                value: "IDR 750",
              },
              {
                value: "IDR 920",
              },
              {
                value: "IDR 710",
              },
              {
                value: "IDR 860",
              },
              {
                value: "286.5 M",
              },
            ],
          },
        ],
      },
      {
        title: "Share Listing Chronology",
        columns: [
          {
            header: "Date",
            width: 230,
          },
          {
            header: "Share Listing Chronology",
            width: 605,
          },
        ],
        rows: [
          {
            label: "30 Jun – 2 Jul 1997",
            cells: [
              {
                value: "Public Offering Period",
              },
            ],
          },
          {
            label: "09 Jul 1997",
            cells: [
              {
                value: "Allotment Date",
              },
            ],
          },
          {
            label: "21 Jul 1997",
            cells: [
              {
                value:
                  "Listed on the Jakarta and Surabaya Stock Exchanges: 150,000,000 registered shares, nominal value Rp500 per share, initial public offering price Rp2,950 per share.",
              },
            ],
          },
          {
            label: "27 Jan 1999",
            cells: [
              {
                value:
                  "Bonus shares at a 5:8 ratio, bringing total bonus shares to 240,000,000 registered shares.",
              },
            ],
          },
          {
            label: "08 Nov 1999",
            cells: [
              {
                value:
                  "Stock split to nominal value Rp250 per share; 780,000,000 registered shares listed on the stock exchange.",
              },
            ],
          },
          {
            label: "30 Jan 2001",
            cells: [
              {
                value: "Scriptless Trading.",
              },
            ],
          },
          {
            label: "10 Dec 2014",
            cells: [
              {
                value:
                  "Stock split to nominal value Rp125 per share; 1,560,000,000 registered shares listed. Price before corporate action Rp1,805 and after corporate action Rp915.",
              },
            ],
          },
          {
            label: "01 Oct – 31 Dec 2015",
            cells: [
              {
                value:
                  "Share buyback totaling 47,338,000 shares, amounting to Rp24,762,645,480.",
              },
            ],
          },
          {
            label: "21 Jun 2018",
            cells: [
              {
                value:
                  "Start of sale of buyback shares through the Indonesia Stock Exchange, totaling 47,338,000 shares.",
              },
            ],
          },
          {
            label: "16 Mar – 16 Jun 2020",
            cells: [
              {
                value:
                  "Share buyback totaling 5,159,000 shares, amounting to Rp2,053,548,600.",
              },
            ],
          },
          {
            label: "01 Aug 2021",
            cells: [
              {
                value:
                  "Start of sale of buyback shares through the Indonesia Stock Exchange, totaling 23,348,000 shares.",
              },
            ],
          },
          {
            label: "01 Sep 2023 – 21 Feb 2025",
            cells: [
              {
                value:
                  "Share buyback totaling 90,162,200 shares (5.78% of total outstanding shares), average acquisition price Rp1,065 per share, total funds utilized Rp99,453,751,519.",
              },
            ],
          },
        ],
      },
    ],
  },
  shareholders: {
    eyebrow: "SHAREHOLDERS",
    title: "Shareholders Composition",
    description:
      "An overview of our shareholder structure and ownership composition.",
    tables: [
      {
        columns: [
          {
            header: "No.",
            width: 68,
          },
          {
            header: "Shareholder Composition",
            width: 406,
          },
          {
            header: "Shares",
            width: 200,
            alignRight: true,
          },
          {
            header: "Percentage",
            width: 160,
            alignRight: true,
          },
        ],
        rows: [
          {
            label: "1",
            cells: [
              {
                value: "PT Example Holding",
              },
              {
                value: "600,000,000",
              },
              {
                value: "60.00%",
              },
            ],
          },
          {
            label: "2",
            cells: [
              {
                value: "Shareholder A",
              },
              {
                value: "20,000,000",
              },
              {
                value: "2.00%",
              },
            ],
          },
          {
            label: "3",
            cells: [
              {
                value: "Shareholder B",
              },
              {
                value: "10,000,000",
              },
              {
                value: "1.00%",
              },
            ],
          },
          {
            label: "4",
            cells: [
              {
                value: "Treasury Stock",
              },
              {
                value: "70,000,000",
              },
              {
                value: "7.00%",
              },
            ],
          },
          {
            label: "5",
            cells: [
              {
                value: "Public",
              },
              {
                value: "300,000,000",
              },
              {
                value: "30.00%",
              },
            ],
          },
        ],
        footer: {
          label: "Total",
          footerCells: [
            {
              value: "1,000,000,000",
            },
            {
              value: "100%",
            },
          ],
        },
      },
    ],
  },
} satisfies Record<string, TabTables>;

export type InvestorTableTab = keyof typeof INVESTOR_TABLES;

export const isInvestorTableTab = (slug: string): slug is InvestorTableTab =>
  Object.hasOwn(INVESTOR_TABLES, slug);
