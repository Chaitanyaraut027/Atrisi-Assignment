import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { CampusCompany } from '../models/CampusCompany.js';

const COMPANIES = [
  { srNo: 1, companyName: 'Atlas Copco Gecia', primaryTechStack: ['Numerical', 'Verbal Reasoning', 'Motion Challenge', 'DBMS', 'OOP', 'Java', 'DSA', 'Python'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '6.50 LPA' },
  { srNo: 2, companyName: 'Bentley Systems', primaryTechStack: ['C', 'C++', 'OOP', 'DSA', 'CN', 'OS', 'Spring Boot', 'DevOps'], interviewRounds: ['1. Online Test in College', '2. Online Test in Company Premises', '3. Technical Interview', '4. Technical Interview (Managerial)', '5. HR Interview'], packageLpa: '9.50 LPA' },
  { srNo: 3, companyName: 'Cloud 4C', primaryTechStack: ['CN', 'OS', 'Cloud Computing'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: 'Not specified' },
  { srNo: 4, companyName: 'Cognizant', primaryTechStack: ['C', 'C++', 'Java', 'OOP', 'DS', 'Web Technologies', 'Python', 'Cloud', 'DBMS', 'MySQL', 'ML'], interviewRounds: ['1. Online Assessment', '2. Communication Test', '3. Online Coding Test', '4. Technical Interview', '5. HR Interview'], packageLpa: '4.00 - 6.75 LPA' },
  { srNo: 5, companyName: 'CodeEast Technology', primaryTechStack: ['.NET Core', 'C#'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '4.50 LPA' },
  { srNo: 6, companyName: 'Coditas Pvt Ltd', primaryTechStack: ['Front End Technologies', 'Back End Technologies'], interviewRounds: ['1. Applications Filtering', '2. Online Group Discussion 1', '3. Online Group Discussion 2', '4. Online Technical Round Level 1', '5. Online Technical Round Level 2', '6. Communication Round (Final HR & Offer)'], packageLpa: '5.50 LPA' },
  { srNo: 7, companyName: 'Deloitte', primaryTechStack: ['C', 'C++', 'Java', 'DSA', 'SQL', 'Machine Learning'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '12.00 LPA' },
  { srNo: 8, companyName: 'Evertz India', primaryTechStack: ['CN', 'OS', 'OOP', 'Java', 'DS'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '5.50 LPA' },
  { srNo: 9, companyName: 'Hexaware Technologies', primaryTechStack: ['OOP', 'Java', 'DSA', 'DBMS', 'C', 'C++', 'Python'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '4.20 LPA' },
  { srNo: 10, companyName: 'HSBC', primaryTechStack: ['OS', 'Pointers in C', 'Linked List & BST', 'Computer Network', 'Analytical Questions', 'DBMS', 'DSA', 'C++', 'Java', 'MySQL'], interviewRounds: ['Process details not specified'], packageLpa: '9.00 LPA' },
  { srNo: 11, companyName: 'Infosys', primaryTechStack: ['OOP', 'Data Structures', 'C++', 'Project Details', 'Java Fundamentals', 'Basic Linux Commands'], interviewRounds: ['Process details not specified'], packageLpa: '3.36 - 7.50 LPA' },
  { srNo: 12, companyName: 'Jade Global', primaryTechStack: ['Angular.js', 'Node.js', 'React.js', 'JavaScript', 'CSS', 'HTML', 'Bootstrap', 'DBMS', 'DSA', 'CN', 'OS'], interviewRounds: ['1. Pre-placement Talk', '2. Group Discussion', '3. Aptitude / Technical & English Assessment', '4. Technical Interview', '5. HR Interview'], packageLpa: '3.85 LPA' },
  { srNo: 13, companyName: 'Jibe', primaryTechStack: ['DBMS', 'Web Technology', 'OOP', 'Java', 'C', 'C++', 'Python', 'DSA', 'CN', 'OS'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '5.50 - 7.00 LPA' },
  { srNo: 14, companyName: 'Kanaka Software', primaryTechStack: ['Core Programming', 'OOP', 'SQL (Joins, Grouping)', 'DSA'], interviewRounds: ['1. Communication Test', '2. Online Coding Test', '3. Technical Interview', '4. HR Interview'], packageLpa: '3.00 - 5.50 LPA' },
  { srNo: 15, companyName: 'Knorr-Bremse Technology Center India Pvt. Ltd', primaryTechStack: ['C', 'C++', 'OOPs', 'DSA', 'OS', 'Embedded Systems', 'CAN Protocols', 'Problem-Solving'], interviewRounds: ['1. Communication', '2. Technical Interview', '3. HR Interview'], packageLpa: '5.50 LPA' },
  { srNo: 16, companyName: 'nCircle Tech Pvt. Ltd.', primaryTechStack: ['C++', 'OOP', 'DBMS', 'SQL'], interviewRounds: ['1. Aptitude Test', '2. Coding Round', '3. Technical / HR'], packageLpa: '3.50 - 5.50 LPA' },
  { srNo: 17, companyName: 'Persistent Systems', primaryTechStack: ['DSA', 'OOP', 'DBMS', 'OS Fundamentals', 'Java', 'C++'], interviewRounds: ['1. Online Assessment (Aptitude, Coding)', '2. Technical Interview(s)', '3. HR Round'], packageLpa: '5.00 LPA' },
  { srNo: 18, companyName: 'Pienomial', primaryTechStack: ['ML', 'DL', 'OOP', 'Java', 'Python', 'DSA', 'NLP', 'Image Processing', 'Computer Vision'], interviewRounds: ['1. Online Test', '2. Technical Interview (Level 1)', '3. Technical Interview (Level 2)', '4. HR Interview'], packageLpa: '7.00 LPA' },
  { srNo: 19, companyName: 'RSquareSoft Technologies India Pvt.', primaryTechStack: ['DSA', 'OOP', 'DBMS', 'Programming Proficiency'], interviewRounds: ['1. Paper Pencil Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '3.50 - 5.00 LPA' },
  { srNo: 20, companyName: 'Sankey Solutions', primaryTechStack: ['DSA', 'OOPs', 'DBMS', 'SQL'], interviewRounds: ['1. Online Assessment (Aptitude, Coding)', '2. Technical Interview(s)', '3. HR Round'], packageLpa: '4.00 LPA' },
  { srNo: 21, companyName: 'Skill Vedant', primaryTechStack: ['Management Skills', 'Handling Technical Calls', 'ERP Flow'], interviewRounds: ['1. Online GD', '2. Online Technical Interview', '3. Online Personal Interview'], packageLpa: '4.00 - 6.00 LPA' },
  { srNo: 22, companyName: 'Sparthoughts', primaryTechStack: ['DSA', 'JavaScript', 'Java', 'Testing (Selenium)'], interviewRounds: ['1. Behavioral', '2. Technical (Coding / System Design)', '3. HR'], packageLpa: '6.50 LPA' },
  { srNo: 23, companyName: 'Streebo Solutions Pvt. Ltd.', primaryTechStack: ['Aptitude', 'DS', 'Thread', 'Java', 'Python', 'C++', 'SQL'], interviewRounds: ['1. Aptitude / Coding Tests', '2. Multiple Technical Rounds (Full-stack, Core CS, DBMS, Spring Boot, ReactJS)', '3. HR'], packageLpa: '4.00 LPA' },
  { srNo: 24, companyName: 'Tacitbase', primaryTechStack: ['Coding', 'SQL', 'Excel', 'Functional Knowledge'], interviewRounds: ['1. Screening Test + AI', '2. Communication', '3. Technical Round', '4. HR'], packageLpa: '3.50 LPA' },
  { srNo: 25, companyName: 'TATA Power', primaryTechStack: ['Google Cloud', 'AWS', 'Azure', 'Python', 'HTML', 'C++', 'JavaScript', 'RDBMS', 'MySQL', 'PostgreSQL', 'ML', 'Big Data', 'DevSecOps'], interviewRounds: ['1. Gamified Aptitude Test', '2. Psychometric & Async Video Interview', '3. Technical Interview'], packageLpa: '7.00 LPA' },
  { srNo: 26, companyName: 'TCognition', primaryTechStack: ['Aptitude', 'Python', 'Java Fundamentals', 'AWS', 'Databases'], interviewRounds: ['1. Aptitude / Coding Tests', '2. Technical Rounds (Full-stack, Core CS, DBMS, Spring Boot, ReactJS)', '3. HR'], packageLpa: '3.50 LPA' },
  { srNo: 27, companyName: 'TCS', primaryTechStack: ['DBMS', 'Web Technology', 'OOP', 'Java', 'C', 'C++'], interviewRounds: ['1. Multiple Technical Rounds (Full-stack, Core CS, DBMS, Spring Boot, ReactJS)'], packageLpa: '3.60 - 11.00 LPA' },
  { srNo: 28, companyName: 'Tech Mahindra Ltd.', primaryTechStack: ['DSA', 'OOPS', 'OS', 'DBMS', 'Networking'], interviewRounds: ['1. Aptitude', '2. Technical Skills', '3. Project Knowledge & Cultural Fit'], packageLpa: '5.50 LPA' },
  { srNo: 29, companyName: 'Tejas Networks', primaryTechStack: ['Core CS Fundamentals', 'DSA', 'Computer Networking', 'OS Concepts', 'C/C++/Python'], interviewRounds: ['1. Online Test (Aptitude / Coding)', '2. Technical Rounds', '3. HR Round'], packageLpa: '10.00 LPA' },
  { srNo: 30, companyName: 'Thinqloud Solutions Pvt. Ltd.', primaryTechStack: ['DBMS', 'Web Technology', 'OOP', 'Java', 'C', 'C++', 'React', 'Angular'], interviewRounds: ['1. Online Test', '2. Technical Interview', '3. HR Interview'], packageLpa: '3.50 LPA' },
  { srNo: 31, companyName: 'Unlox Technology', primaryTechStack: ['Management Skills', 'Handling Technical Calls', 'ERP Flow'], interviewRounds: ['1. Online GD', '2. Online Technical Interview', '3. Online Personal Interview'], packageLpa: '5.00 - 7.00 LPA' },
  { srNo: 32, companyName: 'Wipro Pari', primaryTechStack: ['DSA', 'OOPS', 'DBMS', 'Networking', 'Problem-Solving', 'Electronics / PLC / Design'], interviewRounds: ['1. Online GD', '2. Online Technical Interview', '3. Online Personal Interview'], packageLpa: '3.50 LPA' },
];

// Probable arrival dates for upcoming companies (12..32) spaced between Jan 2027 and March 2027
const UPCOMING_DATES = [
  '2027-01-05', '2027-01-12', '2027-01-18', '2027-01-24', '2027-01-29',
  '2027-02-03', '2027-02-08', '2027-02-12', '2027-02-16', '2027-02-20',
  '2027-02-24', '2027-02-28', '2027-03-04', '2027-03-08', '2027-03-12',
  '2027-03-16', '2027-03-19', '2027-03-22', '2027-03-25', '2027-03-28',
  '2027-03-31',
];

async function seed() {
  if (!env.MONGODB_URI) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }
  await mongoose.connect(env.MONGODB_URI);

  for (const item of COMPANIES) {
    const isVisited = item.srNo <= 11; // Atlas Copco (1) through Infosys (11)
    const probableArrivalDate = isVisited
      ? null
      : UPCOMING_DATES[item.srNo - 12] || '2027-03-31';

    await CampusCompany.findOneAndUpdate(
      { srNo: item.srNo },
      {
        $set: {
          ...item,
          visitStatus: isVisited ? 'VISITED' : 'UPCOMING',
          probableArrivalDate,
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log(`Seeded ${COMPANIES.length} campus companies (1-11 VISITED, 12-32 UPCOMING).`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
