import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "./api";

// ─── DATA ───────────────────────────────────────────────────────────────────

const DEPARTMENTS = [
  "HR", "IT", "Accounts", "Risk & Compliance", "Credit", "Investment", "Marketing", "Operations"
];

const COMPANY_POLICIES = [
  {
    id: "policy-1",
    title: "Code of Conduct & Ethics",
    content: `Our organization is built on a foundation of integrity, respect, and accountability. Every employee is expected to conduct themselves in a manner that reflects our core values.

**Professional Behavior:** All employees must maintain a professional demeanor in all interactions — with colleagues, clients, and external stakeholders. Harassment, discrimination, or bullying of any kind is strictly prohibited and will result in immediate disciplinary action.

**Conflict of Interest:** Employees must disclose any personal, financial, or professional relationships that may create a conflict of interest with their duties. This includes external directorships, investments in competitor firms, or relationships with vendors.

**Confidentiality:** Proprietary information, client data, and internal communications are strictly confidential. Employees must not share sensitive information with unauthorized individuals, including family members.

**Gifts & Hospitality:** Employees may not accept gifts or hospitality from clients or vendors exceeding the value of GHS 300 without prior written approval from their line manager and the Compliance department.

**Reporting Violations:** All employees have a duty to report any suspected violations of this Code to the Ethics Hotline or directly to HR. Whistleblower protections are in full effect and retaliation against reporters is a terminable offense.`
  },
  {
    id: "policy-2",
    title: "Data Privacy & Information Security",
    content: `The organization handles sensitive financial and personal data. Protecting this data is a legal obligation and a core operational responsibility.

**Data Classification:** All data must be classified as Public, Internal, Confidential, or Restricted. Employees must handle each classification according to the Data Handling Matrix provided in the IT portal.

**Password Policy:** Passwords must be a minimum of 12 characters, containing uppercase, lowercase, numbers, and special characters. Passwords must be changed every 90 days. Sharing of passwords is strictly prohibited.

**Device Security:** All company devices must have full-disk encryption enabled. Employees must lock their screens when stepping away from their workstations. Personal USB drives may not be connected to company devices without IT authorization.

**Remote Work:** When working remotely, employees must connect via the company VPN. Public Wi-Fi networks must not be used without VPN protection. Video calls involving sensitive information must be conducted in private spaces.

**Data Breaches:** Any suspected data breach must be reported to IT Security within 1 hour of discovery. The organization has a 72-hour regulatory reporting obligation for material breaches.`
  },
  {
    id: "policy-3",
    title: "Health, Safety & Wellbeing",
    content: `We are committed to providing a safe, healthy, and supportive working environment for all employees.

**Workplace Safety:** All employees must familiarize themselves with emergency evacuation procedures posted at each floor. Fire drills are conducted quarterly. Any hazards must be reported to Facilities Management immediately.

**Mental Health:** The organization provides access to an Employee Assistance Programme (EAP) offering confidential counseling and mental health support. Employees are encouraged to speak with their line manager or HR if they are experiencing difficulties.

**Absence Management:** All absences must be reported to the line manager before 9:00 AM on the first day of absence. Medical certificates are required for absences exceeding 3 consecutive days. Return-to-work interviews will be conducted after any absence.

**Ergonomics:** Employees are entitled to a workstation assessment. Proper ergonomic equipment is available upon request from Facilities. Regular screen breaks of 5 minutes every hour are recommended.

**Substance Policy:** The organization operates a zero-tolerance policy for alcohol and drug use during working hours or on company premises.`
  },
  {
    id: "policy-4",
    title: "Equal Opportunity & Diversity",
    content: `We celebrate diversity and are committed to creating an inclusive environment where every individual can thrive.

**Non-Discrimination:** Employment decisions are made on the basis of merit, qualifications, and organizational needs — never on grounds of race, gender, age, religion, nationality, disability, sexual orientation, or any other protected characteristic.

**Inclusive Recruitment:** All job postings use inclusive language. Interview panels must be diverse. Candidates must be assessed against objective, pre-defined criteria.

**Reasonable Adjustments:** Employees with disabilities or health conditions may request reasonable adjustments to their working arrangements. Requests are handled confidentially by HR.

**Pay Equity:** The organization conducts annual pay equity reviews to identify and address any unexplained pay gaps. Results are published internally.

**Diversity Training:** All employees are required to complete annual diversity and inclusion training. Managers receive additional training on inclusive leadership.`
  },
  {
    id: "policy-5",
    title: "IT Policy (Teachers' Fund)",
    content: `Teachers' Fund of GNAT seeks to become the foremost private solidarity fund in Ghana with focus on value maximization and enhanced quality of life for members. The IT Policy provides the framework for safeguarding and managing the information assets and services of the Fund.

**Purpose:** This Policy establishes the framework for safeguarding the Fund's information and technological assets against known and emerging threats to ensure confidentiality, integrity and availability of those resources at all times. It defines and streamlines IT operations, secures the IT infrastructure, establishes a holistic approach for managing IT-related risks, and ensures the right competencies are maintained for effective management of IT resources.

**Scope:** This Policy applies to all information assets, technology applications and equipment within Teachers' Fund, regardless of the department or unit that owns and/or uses it. It also extends to the use of third party applications and gadgets entrusted to TF whether or not hosted on the Fund's premises. Activities in scope include IT hardware and software ownership, IT procurement and project management, information security management systems, IT risk governance, service operations and incident management, management of outsourced services, and disaster recovery and business continuity.

**Policy Statement:** Information security shall be a board-level concern and integrated into the culture of the Fund. Staff knowledge on information security shall be enhanced and regularly upgraded via tutorials and awareness programs. The security of the IT environment remains the primary responsibility of the Head of IT. All staff of TF are expected to abide by laid down controls for ensuring a secured information system. Access to sensitive information shall be granted with the approval of the General Manager.

**Acceptable Usage:** Using the Fund's IT resources for the following purposes is prohibited unless expressly approved: conduct of personal/private business, unauthorized or fraudulent access to systems, infringement on intellectual property rights, access to non-business websites beyond those required for job duties, and access, download or transmission of offensive media. The Fund reserves the right to monitor usage or access, examine or retrieve the contents of its technology assets without prior notice.

**Information Classification:** The Fund classifies its information assets as follows — Strictly Confidential (extremely sensitive information including trade secrets, investigative reports, user access credentials), Confidential (sensitive information with significant but limited adverse impact if compromised, including corporate strategy, medical and payroll records), Business Use Only (restricted to internal use, including internal memos and SOPs), and Public (any information available to the public such as published accounts and public notices).

**Password Policy:** All employees will be assigned individual usernames and passwords. Passwords must be a minimum of eight (8) alphanumeric characters. Password expiry is set to 45 days for users and 30 days for system administrators. User accounts shall be locked after three (3) unsuccessful login attempts. Employees must never share or disclose their passwords. The standard password-protected screen saver must be activated when the PC is left unattended, and sessions expire after 15 minutes of inactivity.

**Remote Access:** No employee may download or install any tool for third party connections except those provided by the Fund such as the VPN software. Use of remote desktop sharing applications such as TeamViewer and AnyDesk is prohibited without prior approval by the Head of IT. All third party connections are owned by the Fund and can be terminated if deemed to be abused.

**Cybersecurity:** The Fund shall invest in appropriate intrusion detection and prevention tools, maintain updated anti-virus software on all computing devices, and conduct regular vulnerability assessment and penetration testing (VAPT). All vulnerabilities rated as 'critical', 'severe' or 'high' shall be remediated within 30 days of discovery, with the remainder addressed within 90 days. Staff shall be trained and sensitized on cybersecurity at least once a year.

**Email Usage:** Staff emails shall be used for official and TF-sanctioned purposes only. Staff shall not use official emails in social media subscriptions. Employees must not open attachments and links that appear suspicious or emanate from strange sources, and must avoid sending highly confidential information via email without encryption.

**Bring Your Own Device (BYOD):** Staff are not allowed, without authorization, to bring personal computing devices to TF offices. Where approved, the private device shall not be connected to TF's network unless the necessary security safeguards are applied. Breach of BYOD policy could result in confiscation of the device and/or sanctions per the TF code of conduct.

**Backup & Disaster Recovery:** Full backups shall be done daily after close of business, and also weekly, monthly and yearly. Backup tapes/drives shall be stored securely off-site in lockable fire-resistant safes. The Fund shall have a fully functional Disaster Recovery (DR) Site where critical applications and databases are replicated. Semi-annual DR tests shall be conducted and results measured against planned Recovery Point Objectives (RPOs) and Recovery Time Objectives (RTOs).

**Policy Breaches:** Breaches in respect of provisions in this Policy shall provide grounds for disciplinary action in line with Teachers' Fund Disciplinary Code. The nature of the sanction will be informed by the severity of the exposure or loss suffered due to the breach.`
  },
  {
    id: "policy-6",
    title: "HR Manual — Staff Rules & Conditions of Service",
    content: `The HR Manual embodies the terms and conditions of service at Teachers Fund and applies to all members of staff. The Board reserves the right to modify this manual when deemed necessary. Where anything in this manual conflicts with the Labour Act, 2003 (Act 651), the provisions of that Act shall prevail.

**Code of Conduct & Ethics:** Employees are expected to deal honestly, truthfully and fairly with the Fund's customers and suppliers. Employees are prohibited from making personal representations to Board members or GNAT officials on official matters, deriving personal benefit that creates a conflict of interest, engaging in financial transactions that would bring the Fund into disrepute, and lending money in a private capacity to Fund customers or employees. Where an actual or potential conflict of interest arises, it must be immediately disclosed to the supervisor.

**Oath of Confidentiality:** On the first day of assumption of duty, every employee must swear the Oath of Confidentiality. Confidential information covered includes information relating to Fund members, salary and allowances, Board transactions and decisions, financial transactions and audit reports, disciplinary reports, and personal employee records. This obligation continues after ceasing to be an employee. Failure to comply may result in summary dismissal.

**Sexual Harassment:** Sexual harassment constitutes gross misconduct and is strictly prohibited. It includes requests for sexual favours, unwelcome sexual advances, and other verbal or physical conduct of a sexually harassing nature. Reports must be investigated within 14 days and referred to the Disciplinary Committee for appropriate action within a further 14 days.

**Use of Fund Property:** All employees must sign an asset tracking form upon receipt of Fund property. Fund property must be used only for its intended purpose. Employees must not allow Fund property to be used by unauthorized persons. Any employee involved in an accident due to negligence, alcohol consumption or drug-taking will be required to pay for damaged property. Theft of Fund property will result in disciplinary action.

**Dress Code:** Male employees must wear neat dark suits/blazers, shirts, dark shoes and ties. Female employees must wear neat business attire including dresses, suits, skirts, trousers or blazers with simple accessories. Clothing must cover tattoos. Slippers are not permitted. On Fridays, corporate clothing (cloth or corporate Lacoste T-shirt) must be worn — the Lacoste T-shirt is mandatory on the last Friday of each month. Trainers/camp boots are not permitted during working hours.

**Electronic Medium:** All electronic media systems including email, internet, hardware, software, LAN, and all information composed, transmitted or stored in these systems are the property of the Fund. Electronic systems are for conducting the Fund's business only — use for personal commercial purposes is strictly prohibited. The Fund may review, audit, intercept and access all matters on its systems at any time without prior notice. Employees should have no expectation of privacy regarding any matter created, received or sent from the email or internet system. Using another employee's password to access files or stored communications is prohibited.

**Arrest & Conviction:** If an employee is arrested or convicted, they must inform their HOD not later than five (5) working days after the incident. Criminal conviction may result in termination of appointment. An employee convicted of drug-related offences must inform their HOD within five working days regardless of the plea entered.

**Normal Working Hours:** Regular office hours are Mondays through Friday, 8:00 am to 5:00 pm, inclusive of one hour lunch break from 12:30 pm to 1:30 pm. Overtime requires prior management approval. All employees leaving the Fund's premises during working hours must obtain permission from their supervisor.`
  }
];

const POLICY_QUIZ = [
  { q: "What is the minimum password length required under the TF IT Policy?", options: ["6 characters", "8 alphanumeric characters", "10 characters", "12 characters"], answer: 1 },
  { q: "After how many unsuccessful login attempts will a user account be locked?", options: ["2 attempts", "3 attempts", "5 attempts", "10 attempts"], answer: 1 },
  { q: "Within how many days must 'critical' or 'high' IT vulnerabilities be remediated?", options: ["7 days", "14 days", "30 days", "90 days"], answer: 2 },
  { q: "When must an employee swear the Oath of Confidentiality?", options: ["Within the first week", "At the end of probation", "On the first day of assumption of duty", "After confirmation of appointment"], answer: 2 },
  { q: "What are the normal working hours at Teachers Fund?", options: ["8am–4pm, Mon–Fri", "8am–5pm, Mon–Fri", "9am–5pm, Mon–Fri", "8am–5pm, Mon–Sat"], answer: 1 },
  { q: "Which of the following is a Major Offence Category II (Summary Dismissal) at Teachers Fund?", options: ["Lateness to work", "Reckless driving", "Fraud or embezzlement", "Spreading false information"], answer: 2 },
  { q: "What is the compulsory retirement age at Teachers Fund?", options: ["55 years", "58 years", "60 years", "65 years"], answer: 2 },
  { q: "If an employee is arrested, within how many working days must they inform their HOD?", options: ["2 days", "3 days", "5 days", "7 days"], answer: 2 },
];

const DEPT_MODULES = {
  "HR": [
    { id: "hr-1", title: "About Teachers Fund & HR Governance", duration: "15 min", content: `Teachers Fund (the Fund) is a retirement supplement scheme for the Ghana National Association of Teachers (GNAT), established as a Trust in May 1998 and incorporated under the Companies Act 163 (Act 179) in 1999. The Fund's focus is to offer welfare social benefits to its members and provide a meaningful return on its undertakings.

**Subsidiaries:** The Fund has three wholly owned subsidiaries: Credit Mall Limited (CML) — established in 2001, engaged in the sale of household appliances on credit to members; TF Financial Services Limited (TFFSL) — established in 2007, providing credit to salaried workers and businesses; and TF Properties Limited (TFPL) — managing the Fund's property and housing-related investments including the eight-storey office block on Independence Avenue and the thousand-bed hostel at the University of Ghana.

**Governance:** The Fund is governed by a fifteen-member Board of Trustees comprising ten (10) regional representatives of GNAT, two (2) executive members of the National Council of GNAT, and three (3) non-members of GNAT appointed for their expertise in Fund Management. The Board presents an annual report on operations to the National Council of GNAT.

**Objectives of the HR Manual:** The HR Manual exists to encourage Human Resource decisions based on standard policies, avoid inconsistencies in HR decision-making, encourage the development of an appropriate Teachers Fund culture, and provide direction and authority in the day-to-day administration of human resources.

**General Terms & Conditions:** The rules in this manual embody the terms and conditions of service and apply to all members of staff. The Board reserves the right to modify this manual when it deems it necessary. Where anything in this manual conflicts with the Labour Act, 2003 (Act 651) or any other relevant statute, the provisions of that statute shall prevail.

**Normal Working Hours:** Regular office hours are Mondays through Friday, 8:00 am to 5:00 pm, inclusive of one hour lunch break from 12:30 pm to 1:30 pm. Overtime outside normal hours requires prior management approval through the HR/Admin Manager.` },

    { id: "hr-2", title: "Recruitment, Selection & Probation", duration: "25 min", content: `The Fund is committed to attracting, selecting and retaining capable employees through competitive, fair and equitable selection processes based on merit.

**Equal Opportunity:** The Fund shall give equal opportunity to all persons and shall not discriminate on grounds of colour, race, religion, sex, ethnicity, physical disability, creed or origin.

**Employment Categories:** The Fund engages staff under four categories — Permanent Employment (full-time employees), Fixed-Term Contract (engaged for a specific period or assignment), National Service Personnel (graduates undertaking mandatory post-graduate service), and Attachment Personnel (undergraduate students undertaking practical training).

**Recruitment Procedure:** When a vacancy arises, the HOD completes an Employee Requisition Form (ERF) and submits it to the HR/Admin Manager. Recruitment shall first be from within — an internal advert is placed before going external. Interview panels for non-managerial positions comprise at least three members including a management team member, the HR/Admin Manager, and the Head of the User Department. Pre-employment checks cover educational certificates, character references, medical examination, and police criminal records verification. All engagements are authorised by the Board of Trustees through the General Manager.

**Appointment Letters:** All appointment letters state the effective date, job title/grade, rate and method of pay, working hours, probationary period, leave entitlements, pension scheme details, notice period, disciplinary rules, and grievance procedure. Letters of regret are sent to all unsuccessful candidates within two weeks of interview.

**Orientation:** All newly engaged employees receive mandatory orientation conducted by the HR/Admin Manager. Orientation covers the Fund's vision, mission and values, historical background, departmental roles, terms and conditions of employment, confidentiality obligations, customer care, and teacher profile and psychology.

**Probation:** All new employees serve a probationary period of up to six (6) months. During probation, employees are assessed on performance, application of values, achievement of objectives, attendance and timekeeping. The probation period may be extended by up to three (3) months where concerns arise. A probationary period shall not exceed nine (9) months in total. Either party may terminate during probation with two (2) weeks' notice or salary in lieu. The General Manager has authority to terminate appointments for employees below Manager level; the Board has authority for Manager level and above.` },

    { id: "hr-3", title: "Performance Management & Training", duration: "25 min", content: `The Fund's Performance Management System is designed to enhance employee productivity and motivation towards achieving the Fund's objectives.

**Performance Management Cycle:** The system operates in three phases. First, Target Setting — at the beginning of each year, HODs meet with employees to agree key objectives, targets and performance expectations, all documented and signed by both supervisor and employee. Second, Mid-Year Review — one-on-one meetings between HODs and subordinates are conducted to assess progress, identify gaps, and determine support required. Third, End-of-Year Appraisal — HODs evaluate actual performance against agreed expectations using verifiable information collected throughout the year. Formal reviews are conducted in the first two weeks of July and January each year.

**Appraisal Levels:** Employees below HOD level are appraised by their respective HODs. HODs are appraised by the General Manager. The General Manager is appraised by the Board of Trustees.

**Addressing Poor Performance:** When performance falls below expectations, the HOD documents the deficiency and prepares a corrective action plan specifying the performance problem, steps to improve, timeframe, consequences of failure, and a follow-up date.

**Appeal of Appraisal:** An employee who disagrees with appraisal results may appeal within ten (10) working days of receipt by confidential memo to the HR/Admin Manager. Decisions on appeals are rendered within a maximum of two (2) weeks.

**Training & Development:** The Fund provides a working environment where continuous learning takes place. Training needs are identified through Training Needs Analysis and performance appraisal results. The Fund facilitates periodic in-house training, open-house short courses, and study leave for approved programmes relevant to the Fund's operations. The Board is the sole authority to grant financial sponsorship for study. Employees who complete training must submit a report within two (2) weeks of resumption detailing skills acquired and how they will be applied. Skills acquired must be shared with team members within two weeks after training.

**Succession Planning:** The Fund identifies high-potential employees capable of rapid advancement. Within the first quarter of each year, the HR/Admin Manager reviews succession planning results and HODs attend a planning meeting. A database of potential successors is maintained and updated annually.` },

    { id: "hr-4", title: "Compensation, Leave & Employee Benefits", duration: "25 min", content: `The Fund's compensation and leave policies are designed to ensure fair, equitable and competitive treatment of all employees.

**Salary Policy:** Salary is linked to job position. Types of salary movements include Merit Increase (recognising performance contribution), Appointment Increase (on promotion to a higher level), Acting Allowance (25% of basic salary for acting in a higher role, after one month of assumption), and Annual Automatic Increment (based on salary scale and good behaviour). A salary survey is conducted at least every five (5) years to ensure market competitiveness. Salaries are paid monthly to a Ghana-incorporated bank nominated by the employee.

**Statutory Deductions:** Every employee contributes to SSNIT — employees contribute 5.5% and the employer contributes 13%, with Tier 1 at 13.5% and Tier 2 at 5%. Income tax is deducted in accordance with prevailing tax regulations.

**Annual Leave Entitlement:** Officer Grade and above are entitled to 24 working days. Below Officer Grade and above Driver Grade receive 20 working days. Driver Grade and below receive 16 working days. Annual leave must be taken in the year it falls due — unused leave is forfeited. An employee who overstays leave by more than 10 working days without notice shall be deemed to have vacated his/her post.

**Sick Leave:** Employees on sick leave receive full pay for up to 6 months, 75% of pay for months 7–9, 50% pay for months 10–12, and cases exceeding 12 months are referred to a Medical Board. This schedule applies to employees with a minimum of 2 years' service.

**Maternity & Paternity Leave:** Female employees are entitled to 12 weeks maternity leave, extendable by at least 4 weeks where complications arise or multiple births occur. On resumption, nursing mothers receive 2 hours daily time off for the first 9 months, and 1 hour daily for the next 3 months. Male employees with a minimum of one year's service are entitled to 2 weeks paternity leave with full pay from the day of delivery.

**Medical Care:** Permanent staff, one spouse, and up to three children (18 years and below) are registered with NHIS and the Fund's medical insurance. The Fund pays insurance premiums on behalf of fixed-term contract staff. Medical bills are not directly refunded — all bills are settled through the medical insurance scheme.

**Bonus Payment:** Performance-based annual bonuses may be paid to confirmed permanent employees who are not subject to any disciplinary action. Disengaging employees (except those dismissed or terminated) receive pro-rata bonus. All monetary payments are pre-audited by the Internal Audit Department.` },

    { id: "hr-5", title: "Code of Conduct, Discipline & Grievance", duration: "30 min", content: `All employees are expected to deal honestly, truthfully and fairly with the Fund's customers, suppliers and colleagues. The Fund shall not tolerate any deceitful practice.

**Oath of Confidentiality:** On the first day of assumption of duty, every employee must swear the Oath of Confidentiality and append their signature. This oath covers information relating to Fund members, salary and allowances, Board transactions and decisions, financial transactions, disciplinary reports, and personal employee records. Failure to comply may result in summary dismissal. The obligation continues after ceasing to be an employee.

**General Code of Conduct:** Employees are prohibited from making personal representations to Board members or GNAT officials on official matters, deriving personal benefit in the course of official duties that creates a conflict of interest, engaging in financial transactions that would bring the Fund into disrepute, lending money in a private capacity to customers or employees, or engaging in any act which might reflect on their integrity. Where a conflict of interest arises, it must be immediately disclosed to the supervisor.

**Sexual Harassment:** Sexual harassment constitutes gross misconduct and is strictly prohibited. Reports shall be investigated within 14 days. HODs who fail to investigate reports without justification may themselves be subject to disciplinary action.

**Dress Code:** Male employees must wear neat suits (preferably dark suit/blazer), shirt, dark shoes and tie. Female employees must wear neat business dresses, suits, skirts, trousers, blouses or blazers with simple accessories. Clothing must cover tattoos. Slippers are not permitted. On Fridays, corporate clothing (cloth or Lacoste T-shirt) must be worn — the corporate Lacoste T-shirt is required on the last Friday of each month.

**Discipline — Minor Offences:** Include insubordination, absenteeism, lateness, deliberate damage of Fund property, reckless driving, spreading false information, and immoral conduct. Punishable by verbal warning, written warning, deferment of increment, or suspension without pay for up to 14 days. After three written warnings within 12 calendar months, the Fund may consider termination.

**Discipline — Major Offences Category I:** Include assault, negligence of duty, drunkenness on duty, divulging vital information, sexual harassment, and breach of the Oath of Confidentiality in a highly sensitive area. Punishment is Termination of Appointment. The employee must be issued a query within 48 hours and appear before a disciplinary committee within one week.

**Discipline — Major Offences Category II:** Include falsification of records, stealing, embezzlement, fraud, bribery, corruption, and dishonesty. Punishment is Summary Dismissal. Before summary termination, the employee is given a fair hearing through query and/or disciplinary hearing. All proven criminal cases are handed to the Ghana Police for prosecution.

**Grievance Process:** When an employee has a grievance, it must be raised with the immediate supervisor within two (2) working days of the incident. If unresolved, it is escalated to the HR/Admin Manager within a further two (2) working days. Unresolved matters escalate to the General Manager (final for employees below manager level) or the Board of Trustees (final for manager level and above). Internal procedures must be fully exhausted before seeking external redress through the National Labour Commission or judicial system.

**Disengagement:** Employees may leave the Fund through voluntary/compulsory retirement, resignation, ill-health retirement, redundancy, vacation of post, termination, summary dismissal, or death. The compulsory retirement age is 60 years. An employee absent from work for 10 continuous working days without excuse shall be deemed to have vacated their post. Exit interviews are conducted for all voluntary leavers and are strictly confidential.` },
  ],
  "IT": [
    { id: "it-1", title: "IT Policy Overview & Information Security", duration: "30 min", content: `Teachers' Fund of GNAT (TF) has invested in a number of technology systems that enable it to run its activities seamlessly to the benefit of members. The IT Policy provides the framework for safeguarding and managing the information assets and services of the Fund.

**Purpose & Scope:** This Policy applies to all information assets, technology applications and equipment within Teachers' Fund, regardless of the department or unit that owns and/or uses it. It covers IT hardware and software ownership, IT procurement and project management, information security management systems (ISMS), IT risk governance and control, service operations and incident management, management of outsourced services, and disaster recovery and business continuity management.

**Policy Statement:** Information security shall be a board-level concern and integrated into the culture of the Fund. The security of the IT environment remains the primary responsibility of the Head of IT. All staff are expected to abide by laid down controls for ensuring a secured information system. A demonstrated need and a request by a user department shall form the basis for granting access to IT resources. Staff or external consultants shall be granted only the access, authority and/or system privileges necessary to accomplish their assigned duties.

**Information Protection:** Information in possession of and/or belonging to TF shall be appropriately classified, labelled and handled in line with its sensitivity. Head of IT shall maintain an inventory of information assets and apply system controls to forestall unauthorized access and use. Access to sensitive information shall be granted with express approval of the General Manager. All staff, at the time of recruitment and on yearly basis, shall sign an 'oath of secrecy' committing to non-disclosure of sensitive/confidential information during and after their stay with the Fund.

**Information Classification:** The Fund classifies its information assets as: Strictly Confidential (extremely sensitive information including trade secrets, investigative reports, user access credentials, and information protected by NDAs, copyright and licensing), Confidential (sensitive information including corporate strategy, medical and payroll records, banking details and transactional records), Business Use Only (restricted to internal use, including internal memos and SOPs), and Public (information available to the public, such as published accounts and public notices).

**Acceptable Usage Policy:** Using the Fund's IT resources for the following is prohibited unless expressly approved: personal/private business, unauthorized or fraudulent access to systems, infringement of intellectual property rights, access to non-business websites, and access, download or transmission of offensive media such as violent, discriminatory or indecent content. The Fund reserves the right without prior notice to monitor usage, examine or retrieve the contents of its technology assets.

**Exception Process:** Exceptions to Policy provisions must be endorsed by the appropriate approval authorities, must be in writing, and must provide appropriate risk analysis of the exposure. Exception approvals are valid for up to 12 months and require re-approval at expiry.

**Policy Breaches:** Breaches shall provide grounds for disciplinary action in line with Teachers' Fund Disciplinary Code. The nature of the sanction will be informed by the severity of the exposure or loss suffered.` },

    { id: "it-2", title: "Access Control, Passwords & Network Security", duration: "30 min", content: `Access to TF systems and network resources must be strictly controlled to safeguard the confidentiality, integrity and availability of the Fund's information assets.

**Access Control Policy:** Business/application owners must develop and secure approval for a segregation of duties matrix to guide system setup and administration of access rights. There shall be a clear separation of duties regarding access request, authorization, creation and administration. Each user shall be uniquely identified by an ID linked to his/her staff ID — shared user IDs are forbidden unless absolutely necessary and approved. Access to TF systems shall be by at least 2-Factor Authentication (2-FA). All staff, consultants and contractors who need access must submit an Access Request Form (ARF) to the Head of IT. User login footprint and activities shall be logged, tracked and reviewed monthly.

**Termination of Access:** Access rights shall be terminated upon expiry of the authorization period or 90 days of inactivity (whichever comes first), termination of contractual relationship with a vendor, when a staff switches role and previous access is no longer required, or upon resignation or dismissal. For dismissed staff, access deactivation must be effected within a maximum of 24 hours of notice being received.

**Password Policy:** All employees will be assigned individual usernames and passwords for each system they are authorized to access. Passwords must be a minimum of eight (8) alphanumeric characters and may include symbols. Password expiry is set to 45 days for users and 30 days for system administrators. Users shall be notified 10 days prior to expiry. Accounts shall be locked after three (3) unsuccessful login attempts. A user cannot reuse the same password used consecutively within the last 180 days. The PC must always be logged off when leaving the workstation, even briefly. Sessions expire after 15 minutes of inactivity.

**Network Security:** The Fund's internal communication networks shall be segregated from external networks using tools such as DMZ, relays, routers, firewalls, proxies and encrypted tunnels. All unused ports and network nodes shall be blocked and constantly monitored. There shall be end-to-end encryption of data in motion between local networks. Connectivity within TF premises shall be via LAN with WAN deployed for inter-office connections. The Fund shall engage ISPs that can deliver high-speed, reliable connectivity, with primary and secondary connections provided by different ISPs.

**Remote Access Policy:** No employee may download or install any tool or software for third party connections except those provided by the Fund (such as VPN software). Use of remote desktop sharing applications such as TeamViewer and AnyDesk is prohibited without prior notification and approval from the Head of IT. All third party connections are owned by the Fund and can be terminated if deemed to be abused. All remote accesses shall be monitored during use.

**Generic Account Policy:** Generic or shared accounts are generally discouraged. Where business need exists, each generic account must have a specific purpose with clear justification, must have the lowest privilege necessary, must have a designated owner, and shall be closed if unused within 30 days. Confidentiality of authentication mechanisms must be maintained within the group.` },

    { id: "it-3", title: "Cybersecurity, Malware & Encryption", duration: "35 min", content: `Cybersecurity focuses on the preservation of confidentiality, integrity and availability of information. Cyber threats may result from phishing, malwares, social engineering, viruses and other sources. The cost of cybersecurity breaches can be enormous to the Fund.

**Cybersecurity Policy:** The Fund shall invest in appropriate intrusion detection and prevention tools including firewalls and intrusion detection and prevention systems (IDS & IPS). These defence solutions shall be kept up-to-date with configuration settings kept confidential at all times. Regular vulnerability assessment and penetration testing (VAPT) shall be conducted. Internal vulnerability scans shall be conducted quarterly to complement annual VAPT. All vulnerabilities rated as 'critical', 'severe' or 'high' shall be remediated within 30 days of discovery; the remainder within 90 days. VAPT results shall be classified as confidential. Staff, suppliers and vendors shall be trained on cybersecurity at least once a year.

**Malware Prevention Policy:** All computing devices shall have the latest version of an approved anti-malware solution installed before deploying on the network. The anti-malware software shall be deployed centrally and synchronously updated on all devices. The solution shall be configured for real-time scanning and complemented by a full scan of all devices at least once a month. Under no circumstance should an end-user alter the configuration of the anti-malware solution, uninstall it, or install unauthorized anti-malware software. Staff responsibilities include guarding against phishing attacks through email attachments and suspicious links, not connecting official devices to public networks, and reporting suspected malware infections to the system administrator immediately.

**Encryption Management Policy:** Data, application or system encryption shall be integral to all deployment decisions. All technology equipment, media and/or information classified as 'confidential' shall be in scope for encryption activities. Full disk encryption shall be applied to all mobile devices (computers, laptops, smartphones, tablets, removable storage) owned by the Fund. Data in-motion shall be protected via VPN, Wi-Fi protected access, SSL or appropriate technology. Cloud storage of confidential and mission-critical information is generally prohibited. Encryption keys shall be classified as 'confidential' — access must be restricted to authorized individuals and applications only, and keys must not be stored on the same media as the data they encrypt.

**Email Policy:** Staff emails shall be used for official TF-sanctioned purposes only. Using staff email for unofficial activities or private business is strictly disallowed without prior waiver. Staff shall not use official emails for social media subscriptions. Employees must identify themselves in all electronic communications by setting up approved email signatures, desist from opening suspicious attachments and links, avoid sending highly confidential information via email without encryption, and avoid offensive language in all electronic communications.

**Internet Access Policy:** Internet access by staff shall be on a case-by-case and need-to basis. Management staff may have automatic internet access; other employees require an ARF. The Head of IT shall maintain and enforce a 'safe site' list. Users shall be restricted from accessing unsafe webpages and social media platforms using official internet resources. Staff shall regularly be sensitized on good and secured internet usage.` },

    { id: "it-4", title: "IT Infrastructure, Assets & Backup/DR", duration: "35 min", content: `The effective management of IT infrastructure, assets, and disaster recovery capabilities is critical to the Fund's operational continuity and information security posture.

**IT Asset Management Policy:** All IT assets shall be owned and managed by the Head of IT. No IT equipment or resource shall be procured and/or deployed without the involvement and/or approval of the Head of IT. IT Department shall maintain an IT Asset Register (physical and electronic formats) for all information assets and ensure its accuracy and completeness at all times. Storage tapes, removable media, disks and paper-based records must be securely kept in tamper-proof cabinets in accordance with the sensitivity of the asset. Processes shall be defined for redeployment, disposal and decommissioning of IT assets — data storage media on devices slated for disposal must be securely sanitized (degaussed, fried or physically destroyed) prior to disposal. Disposal of equipment via public dumps is prohibited.

**Hardware Security Policy:** Computing hardware shall be procured by, or with expert advice from, the IT Department. All ports for USB, memory chips and other external media storage device connections shall be disabled except for selected management staff and those who require such connections in the discharge of their duties — exceptions require justification via the ARF and approval by the Internal Auditor and/or General Manager. Hardware upgrades shall be done in a controlled manner with data backed up before upgrades are undertaken.

**Physical & Environmental Security Policy:** Only authorized personnel shall have access to sensitive areas (server rooms, data centres, storage libraries, power system areas). Physical and environmental safeguards include authentication controls (badges, key cards, biometric), maintained access registers, physical intrusion alarms and surveillance equipment, and computing systems protected from power disruptions using recommended UPS and surge protectors. Physical access records shall be reviewed at least monthly.

**Server Room Policy:** Access to the server room shall be via 2-FA of biometric, card swipe and physical key. Anyone entering must be authorized — guests must be accompanied by an IT staff at all times and shall never be left alone in the server room. Persons in the server room must maintain cleanliness, refrain from eating or drinking, keep doors and windows shut, and report any suspicious observations. The server room must be protected by smoke/heat detectors integrated into the fire alarm system with a fire suppression agent. Temperature and humidity must be maintained and monitored at all times.

**Backup Policy:** Full backups on storage tapes/drives shall be done daily after close of business. Data shall also be backed up weekly, monthly and yearly. Backup tapes/drives shall be labelled by name, date and time and stored securely off-site in lockable fire-resistant safes. Access to backup storage media shall be strictly restricted to authorized persons. Quarterly testing of backups shall be conducted — encompassing retrieval, restoration, testing and signoff. The Internal Auditor shall certify each test.

**Disaster Recovery:** The Fund shall have a fully functional DR Site where critical applications and databases in the live environment shall be replicated. Real-time data replication shall be pursued as much as practically possible. The Head of IT shall work with user departments to conduct semi-annual DR tests. DR test results shall be measured against planned RPOs and RTOs. DR invocation in times of disaster shall follow the standard procedures documented in the Fund's Business Continuity and Disaster Recovery Policy.

**Service Desk & Incident Management:** The IT Department shall have a single point of call (service desk) for collating and resolving/escalating technology service issues. The desk shall log incidents and service requests, provide first-line investigation and diagnosis, escalate incidents beyond its mandate, keep users informed of resolution timelines, and conduct periodic user satisfaction surveys. Service requests may be logged via incident reporting portal, email or telephone. The Head of IT shall submit monthly reports to management on service desk operations.` },
  ],
  "Accounts": [
    { id: "acc-1", title: "Financial Reporting & Controls", duration: "25 min", content: `The Accounts team is responsible for producing accurate, timely, and compliant financial reports.

**Month-End Close:** The month-end close process follows a strict timeline. Transactions must be posted by the 3rd business day. Reconciliations are completed by the 5th business day. Management accounts are issued by the 10th business day.

**Chart of Accounts:** All postings must use the correct general ledger codes as defined in the Chart of Accounts. Incorrect coding must be corrected via a journal entry with appropriate supporting documentation and dual approval.

**Internal Controls:** The Accounts team operates a dual-control environment. All journal entries above GHS 50,000 require a secondary reviewer. Bank reconciliations must be signed off by the Finance Manager.

**Accounts Payable:** Supplier invoices must be matched against purchase orders before payment processing. The standard payment terms are 30 days. Any early payment requests require Finance Director approval.

**Accounts Receivable:** Overdue accounts are reviewed weekly. Accounts exceeding 60 days require escalation to the Finance Manager. Write-offs above GHS 25,000 require approval from the CFO.` },
  ],
  "Risk & Compliance": [
    { id: "rc-1", title: "Regulatory Framework & Obligations", duration: "30 min", content: `Risk and Compliance professionals are the guardians of the organization's regulatory standing and risk framework.

**Regulatory Bodies:** The organization is subject to oversight by multiple regulators. Timely and accurate regulatory reporting is a non-negotiable obligation. Any regulatory correspondence must be immediately escalated to the Chief Compliance Officer.

**Risk Appetite Framework:** The Board-approved Risk Appetite Statement defines the types and levels of risk the organization is willing to accept. All business activities must be assessed against the risk appetite before approval.

**Three Lines of Defence:** Business units own their risks (1st line). Risk & Compliance provide oversight and challenge (2nd line). Internal Audit provides independent assurance (3rd line). Each line has distinct responsibilities and must operate independently.

**Policy Management:** All policies must be reviewed annually. Material changes require Board or Senior Management Committee approval. Policy exceptions must be formally documented, risk-assessed, and time-limited.

**Regulatory Change:** The Compliance team monitors regulatory developments and assesses impact on the business. Regulatory change projects are tracked on the Compliance register.` },
    { id: "rc-2", title: "AML & Financial Crime Prevention", duration: "35 min", content: `Preventing financial crime is a critical legal and ethical obligation for every financial institution.

**Know Your Customer (KYC):** All customers must be identified and verified before the establishment of a business relationship. Enhanced Due Diligence (EDD) is required for high-risk customers, PEPs, and customers from high-risk jurisdictions.

**Suspicious Activity Reporting:** All employees have a legal obligation to report suspicions of money laundering or financial crime to the Money Laundering Reporting Officer (MLRO) via a Suspicious Activity Report (SAR). Tipping off a subject of a SAR is a criminal offense.

**Transaction Monitoring:** Automated systems flag unusual transaction patterns for review. Analysts must investigate alerts within defined SLAs and document their conclusions regardless of outcome.

**Sanctions Screening:** All customers, transactions, and counterparties must be screened against applicable sanctions lists. Any potential matches must be frozen and escalated immediately. Processing a sanctioned transaction carries severe penalties.

**Record Keeping:** AML records must be retained for a minimum of 5 years from the end of the business relationship. Records must be producible to regulators within 48 hours upon request.` },
  ],
  "Credit": [
    { id: "cr-1", title: "Credit Assessment & Underwriting", duration: "30 min", content: `The Credit team is responsible for evaluating and managing credit risk across the loan portfolio.

**Credit Policy:** All lending decisions must comply with the Board-approved Credit Policy. Exceptions require approval at the appropriate delegated authority level as defined in the Credit Authority Matrix.

**Credit Analysis:** A thorough credit assessment includes: financial statement analysis, cash flow projections, industry and market analysis, management assessment, and collateral valuation. All assessments must follow the standardized Credit Assessment Template.

**Delegated Authorities:** Credit approval authorities are tiered based on exposure size and risk grade. Analysts may approve up to GHS 500,000. Senior analysts up to GHS 2,500,000. Credit Manager up to GHS 10M. Above GHS 10M requires Credit Committee.

**Covenant Monitoring:** All credit facilities with covenants must be monitored quarterly. Covenant breaches must be reported to the Credit Manager within 24 hours and may trigger a credit review.

**Provisioning:** The Expected Credit Loss (ECL) model is applied to all credit exposures in line with IFRS 9. Stage migrations are reviewed monthly and provisions are adjusted accordingly.` },
  ],
  "Investment": [
    { id: "inv-1", title: "Investment Management & Portfolio Strategy", duration: "35 min", content: `The Investment team manages client and proprietary portfolios in line with defined mandates and investment policies.

**Investment Policy Statement:** All portfolios are managed in accordance with an Investment Policy Statement (IPS) that defines objectives, risk tolerance, time horizon, and constraints. Deviations from the IPS require client consent and senior approval.

**Asset Allocation:** Strategic asset allocation is set by the Investment Committee. Tactical deviations are permitted within defined bands. All allocation decisions must be documented with a clear investment rationale.

**Trade Execution:** Trades must be executed at best execution in accordance with the Best Execution Policy. All trades are time-stamped and recorded. Trade allocations must be fair and documented before execution.

**Performance Measurement:** Portfolio performance is measured against agreed benchmarks on a time-weighted return basis. Attribution analysis is conducted quarterly to understand sources of over/underperformance.

**Conflicts of Interest:** All potential conflicts (personal trading, research relationships, soft commissions) must be disclosed and managed in accordance with the Conflicts of Interest Policy. Personal account dealing requires pre-clearance.` },
  ],
  "Marketing": [
    { id: "mk-1", title: "Brand Standards & Communications", duration: "20 min", content: `The Marketing team is the custodian of the organization's brand and all external communications.

**Brand Guidelines:** All marketing materials must adhere to the Brand Guidelines document. Unauthorized use of the logo, brand colors, or tone of voice is prohibited. All new materials must be reviewed by Marketing before publication.

**Regulatory Marketing Compliance:** Financial promotions are subject to strict regulatory requirements. All customer-facing materials that constitute a financial promotion must be approved by the Compliance team before release. Misleading or unbalanced communications are prohibited.

**Digital Marketing:** Social media posts on behalf of the organization require manager approval. Employees must not post comments about the organization, clients, or competitors on personal social media that could be attributed to their professional role.

**Campaign Management:** All marketing campaigns must have a defined brief, budget, target audience, KPIs, and post-campaign review. Campaign spend must be tracked against the marketing budget and reported monthly to the Finance team.

**Media & PR:** All media inquiries must be directed to the Head of Marketing. Employees are not authorized to speak to the press on behalf of the organization without prior approval.` },
  ],
  "Operations": [
    { id: "op-1", title: "Operational Processes & Controls", duration: "25 min", content: `The Operations team ensures the smooth, efficient, and controlled execution of the organization's day-to-day business activities.

**Process Documentation:** All operational processes must be documented in Standard Operating Procedures (SOPs). SOPs must be reviewed annually and after any material process change. Employees must follow documented SOPs and raise any deviations immediately.

**Maker-Checker Controls:** All material operational tasks operate under a maker-checker principle — the person who executes a transaction must not be the same person who approves or verifies it. This control is non-negotiable and must never be overridden.

**Service Level Agreements:** All operations activities are governed by internal and external SLAs. SLA performance is tracked daily. Breaches must be reported to the Operations Manager with a root cause analysis within 24 hours.

**Reconciliations:** Daily reconciliations are performed for all key accounts and positions. Breaks must be investigated and resolved within defined timeframes based on materiality. Unresolved breaks are escalated to senior management.

**Business Continuity:** Operations maintains documented business continuity plans for all critical processes. BCP tests are conducted annually. All staff must know their BCP role and the location of offline backup procedures.` },
  ],
};

const DEPT_QUIZZES = {
  "HR": [
    { q: "What is the compulsory retirement age at Teachers Fund?", options: ["55 years", "58 years", "60 years", "65 years"], answer: 2 },
    { q: "What is the maximum probationary period an employee can serve?", options: ["6 months", "9 months", "12 months", "3 months"], answer: 1 },
    { q: "How many working days of annual leave is an Officer Grade employee entitled to?", options: ["16 days", "20 days", "24 days", "30 days"], answer: 2 },
    { q: "What percentage of basic salary is the acting allowance for an employee acting in a higher role?", options: ["10%", "15%", "20%", "25%"], answer: 3 },
    { q: "After how many continuous days of absence without excuse is an employee deemed to have vacated their post?", options: ["5 days", "7 days", "10 days", "14 days"], answer: 2 },
    { q: "How long is maternity leave at Teachers Fund?", options: ["8 weeks", "10 weeks", "12 weeks", "16 weeks"], answer: 2 },
    { q: "What happens to an employee's annual leave if they fail to take it during the year?", options: ["It is carried over to the next year", "It is paid out in cash", "It is forfeited", "It is added to the following year with 50% reduction"], answer: 2 },
    { q: "How many weeks of paternity leave is a male employee entitled to?", options: ["1 week", "2 weeks", "3 weeks", "4 weeks"], answer: 1 },
    { q: "Within how many days of receiving an appeal must a decision be rendered on a performance appraisal appeal?", options: ["1 week", "2 weeks", "3 weeks", "1 month"], answer: 1 },
    { q: "What is the employee's SSNIT contribution rate?", options: ["2.5%", "5%", "5.5%", "13%"], answer: 2 },
  ],
  "IT": [
    { q: "What is the minimum password length required under the TF IT Policy?", options: ["6 characters", "8 alphanumeric characters", "10 characters", "12 characters"], answer: 1 },
    { q: "After how many unsuccessful login attempts will a user account be locked?", options: ["2 attempts", "3 attempts", "5 attempts", "10 attempts"], answer: 1 },
    { q: "What is the password expiry period for regular users?", options: ["30 days", "45 days", "60 days", "90 days"], answer: 1 },
    { q: "Within how many days must 'critical' or 'high' vulnerabilities be remediated after discovery?", options: ["7 days", "14 days", "30 days", "90 days"], answer: 2 },
    { q: "How often must internal vulnerability scans be conducted?", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 1 },
    { q: "How often must a full malware scan of all devices be conducted at minimum?", options: ["Daily", "Weekly", "Monthly", "Quarterly"], answer: 2 },
    { q: "After how many days of inactivity shall a generic/shared account be closed?", options: ["7 days", "14 days", "30 days", "60 days"], answer: 2 },
    { q: "How often must DR (Disaster Recovery) tests be conducted?", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 2 },
    { q: "For dismissed staff, within what timeframe must IT access be deactivated?", options: ["Immediately, same hour", "Within 24 hours", "Within 48 hours", "On the last day of work"], answer: 1 },
    { q: "Cloud storage of confidential and mission-critical information is:", options: ["Encouraged for convenience", "Generally prohibited", "Allowed with manager approval", "Allowed only for HR data"], answer: 1 },
  ],
  "Accounts": [
    { q: "By which business day must management accounts be issued?", options: ["5th", "8th", "10th", "15th"], answer: 2 },
    { q: "What is the threshold for journal entries requiring a secondary reviewer?", options: ["GHS 5,000", "GHS 25,000", "GHS 50,000", "GHS 500,000"], answer: 2 },
    { q: "What are the standard supplier payment terms?", options: ["15 days", "30 days", "45 days", "60 days"], answer: 1 },
  ],
  "Risk & Compliance": [
    { q: "How long must AML records be retained?", options: ["2 years", "3 years", "5 years", "7 years"], answer: 2 },
    { q: "Who must SARs be submitted to?", options: ["Line Manager", "Compliance Officer", "MLRO", "Regulator directly"], answer: 2 },
    { q: "How often must all policies be reviewed?", options: ["Every 6 months", "Annually", "Every 2 years", "Every 3 years"], answer: 1 },
  ],
  "Credit": [
    { q: "Up to what amount can a Credit Analyst approve independently?", options: ["GHS 250,000", "GHS 500,000", "GHS 1,000,000", "GHS 2,500,000"], answer: 1 },
    { q: "How often are credit covenants monitored?", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 1 },
    { q: "Within what timeframe must covenant breaches be reported?", options: ["1 hour", "24 hours", "48 hours", "End of week"], answer: 1 },
  ],
  "Investment": [
    { q: "What return methodology is used for performance measurement?", options: ["Money-weighted return", "Time-weighted return", "Simple return", "Annualized return"], answer: 1 },
    { q: "What is required before executing personal account trades?", options: ["Manager notification", "Pre-clearance", "Post-trade disclosure", "No requirement"], answer: 1 },
    { q: "How often is attribution analysis conducted?", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 1 },
  ],
  "Marketing": [
    { q: "Who must approve customer-facing financial promotions?", options: ["Marketing Manager", "CEO", "Compliance team", "Legal team"], answer: 2 },
    { q: "Who should media inquiries be directed to?", options: ["CEO", "HR", "Head of Marketing", "Any senior manager"], answer: 2 },
    { q: "How often must marketing campaign spend be reported to Finance?", options: ["Weekly", "Monthly", "Quarterly", "Annually"], answer: 1 },
  ],
  "Operations": [
    { q: "What is the maker-checker control principle?", options: ["Two people must work on the same task simultaneously", "The executor and approver must be different people", "All tasks need manager sign-off", "Tasks must be done twice independently"], answer: 1 },
    { q: "Within what timeframe must SLA breaches be reported with root cause?", options: ["4 hours", "24 hours", "48 hours", "End of week"], answer: 1 },
    { q: "How often are Business Continuity Plans tested?", options: ["Monthly", "Quarterly", "Annually", "Every 2 years"], answer: 2 },
  ],
};

// ─── PER-MODULE MINI QUIZZES ─────────────────────────────────────────────────
// Each module gets 3–5 questions. Must score 100% to proceed.

const MODULE_QUIZZES = {
  // ── POLICIES ──
  "policy-1": [
    { q: "Employees must deal honestly, truthfully and fairly with customers and suppliers.", options: ["True", "False"], answer: 0 },
    { q: "An employee may engage in financial transactions that benefit them personally during official duties without restriction.", options: ["True", "False"], answer: 1 },
    { q: "What should an employee do immediately if they become aware of an actual or potential conflict of interest?", options: ["Ignore it if it is minor", "Disclose it to their supervisor", "Report it to the Board directly", "Wait until annual review"], answer: 1 },
  ],
  "policy-2": [
    { q: "All data must be classified as Public, Internal, Confidential, or Restricted.", options: ["True", "False"], answer: 0 },
    { q: "A suspected data breach must be reported to IT Security within:", options: ["24 hours", "72 hours", "1 hour", "End of business day"], answer: 2 },
    { q: "Personal USB drives may be connected to company devices without any restrictions.", options: ["True", "False"], answer: 1 },
  ],
  "policy-3": [
    { q: "Medical certificates are required for absences exceeding how many consecutive days?", options: ["1 day", "2 days", "3 days", "5 days"], answer: 2 },
    { q: "The organisation operates a zero-tolerance policy for alcohol and drug use during working hours.", options: ["True", "False"], answer: 0 },
    { q: "Fire drills are conducted:", options: ["Monthly", "Quarterly", "Annually", "Only when required"], answer: 1 },
  ],
  "policy-4": [
    { q: "Employment decisions must never be made on grounds of race, gender, age, religion, or any other protected characteristic.", options: ["True", "False"], answer: 0 },
    { q: "How often does the organisation conduct pay equity reviews?", options: ["Every 6 months", "Annually", "Every 2 years", "Every 3 years"], answer: 1 },
    { q: "Employees with disabilities may request reasonable adjustments to their working arrangements.", options: ["True", "False"], answer: 0 },
  ],
  "policy-5": [
    { q: "What is the minimum password length under the TF IT Policy?", options: ["6 characters", "8 alphanumeric characters", "10 characters", "12 characters"], answer: 1 },
    { q: "After how many failed login attempts is a user account locked?", options: ["2", "3", "5", "10"], answer: 1 },
    { q: "Critical or high IT vulnerabilities must be remediated within:", options: ["7 days", "14 days", "30 days", "90 days"], answer: 2 },
    { q: "Use of TeamViewer or AnyDesk is allowed at any time without approval.", options: ["True", "False"], answer: 1 },
  ],
  "policy-6": [
    { q: "When must an employee swear the Oath of Confidentiality?", options: ["Within the first week", "On the first day of assumption of duty", "After probation", "At annual review"], answer: 1 },
    { q: "Which of the following is a Major Offence Category II (Summary Dismissal)?", options: ["Lateness to work", "Reckless driving", "Fraud or embezzlement", "Spreading false information"], answer: 2 },
    { q: "Normal working hours at Teachers Fund are:", options: ["8am–4pm Mon–Fri", "8am–5pm Mon–Fri", "9am–5pm Mon–Fri", "8am–5pm Mon–Sat"], answer: 1 },
    { q: "If an employee is arrested, they must inform their HOD within how many working days?", options: ["2", "3", "5", "7"], answer: 2 },
  ],

  // ── HR ──
  "hr-1": [
    { q: "Teachers Fund was established as a Trust in:", options: ["1995", "1998", "2001", "2007"], answer: 1 },
    { q: "The Board of Trustees comprises how many members?", options: ["10", "12", "15", "20"], answer: 2 },
    { q: "Which subsidiary manages the Fund's property investments?", options: ["Credit Mall Limited", "TF Financial Services Limited", "TF Properties Limited", "GNAT Holdings"], answer: 2 },
  ],
  "hr-2": [
    { q: "Recruitment at Teachers Fund must first be attempted:", options: ["Externally", "From within the Fund", "Through recruitment agencies", "Via Board recommendation"], answer: 1 },
    { q: "The maximum probationary period an employee can serve is:", options: ["6 months", "9 months", "12 months", "3 months"], answer: 1 },
    { q: "Pre-employment checks include all of the following EXCEPT:", options: ["Educational certificates", "Character references", "Medical examination", "Social media screening"], answer: 3 },
    { q: "Letters of regret are sent to unsuccessful candidates within:", options: ["1 week", "2 weeks", "1 month", "3 days"], answer: 1 },
  ],
  "hr-3": [
    { q: "Formal performance reviews are conducted in the first two weeks of which months?", options: ["March and September", "April and October", "July and January", "June and December"], answer: 2 },
    { q: "An employee may appeal their appraisal results within how many working days?", options: ["5 days", "7 days", "10 days", "14 days"], answer: 2 },
    { q: "Employees must share skills acquired from training with their team within:", options: ["1 week", "2 weeks", "1 month", "3 months"], answer: 1 },
  ],
  "hr-4": [
    { q: "The acting allowance for an employee in a higher role is:", options: ["10% of basic salary", "15% of basic salary", "20% of basic salary", "25% of basic salary"], answer: 3 },
    { q: "How many working days of annual leave is an Officer Grade employee entitled to?", options: ["16 days", "20 days", "24 days", "30 days"], answer: 2 },
    { q: "Maternity leave at Teachers Fund is:", options: ["8 weeks", "10 weeks", "12 weeks", "16 weeks"], answer: 2 },
    { q: "The employee SSNIT contribution rate is:", options: ["2.5%", "5%", "5.5%", "13%"], answer: 2 },
    { q: "Paternity leave for an eligible male employee is:", options: ["1 week", "2 weeks", "3 weeks", "4 weeks"], answer: 1 },
  ],
  "hr-5": [
    { q: "Sexual harassment reports must be investigated within:", options: ["7 days", "14 days", "21 days", "30 days"], answer: 1 },
    { q: "An employee absent for 10 continuous working days without excuse is deemed to have:", options: ["Resigned", "Vacated their post", "Gone on leave without pay", "Taken sick leave"], answer: 1 },
    { q: "The compulsory retirement age at Teachers Fund is:", options: ["55 years", "58 years", "60 years", "65 years"], answer: 2 },
    { q: "Slippers are permitted in the workplace.", options: ["True", "False"], answer: 1 },
  ],

  // ── IT ──
  "it-1": [
    { q: "The IT Policy applies to all information assets regardless of which department owns them.", options: ["True", "False"], answer: 0 },
    { q: "Access to sensitive information requires approval from:", options: ["Head of IT", "General Manager", "Board of Trustees", "System Auditor"], answer: 1 },
    { q: "Exception approvals to IT Policy provisions are valid for up to:", options: ["3 months", "6 months", "12 months", "2 years"], answer: 2 },
  ],
  "it-2": [
    { q: "Password expiry for regular users is:", options: ["30 days", "45 days", "60 days", "90 days"], answer: 1 },
    { q: "User sessions expire after how many minutes of inactivity?", options: ["5 minutes", "10 minutes", "15 minutes", "30 minutes"], answer: 2 },
    { q: "For dismissed staff, IT access must be deactivated within:", options: ["1 hour", "24 hours", "48 hours", "End of last working day"], answer: 1 },
    { q: "A generic account unused for how many days should be closed?", options: ["7 days", "14 days", "30 days", "60 days"], answer: 2 },
  ],
  "it-3": [
    { q: "Critical vulnerabilities must be remediated within 30 days of discovery.", options: ["True", "False"], answer: 0 },
    { q: "Full disk malware scans should be conducted at minimum:", options: ["Daily", "Weekly", "Monthly", "Quarterly"], answer: 2 },
    { q: "Cloud storage of confidential mission-critical information is:", options: ["Encouraged for efficiency", "Generally prohibited", "Allowed with IT approval", "Allowed for management only"], answer: 1 },
    { q: "Staff should be trained and sensitized on cybersecurity at least:", options: ["Every 6 months", "Annually", "Every 2 years", "Only at onboarding"], answer: 1 },
  ],
  "it-4": [
    { q: "Data storage media on devices slated for disposal must be:", options: ["Reformatted and reused", "Securely sanitized or destroyed", "Donated as-is", "Returned to the vendor"], answer: 1 },
    { q: "DR tests are conducted:", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 2 },
    { q: "The server room must never be left unattended unless it is:", options: ["After 6pm", "Fully secured", "Only IT staff are present", "Monitored by CCTV"], answer: 1 },
    { q: "Full data backups must be done:", options: ["Weekly", "Daily after close of business", "Monthly", "Every 12 hours"], answer: 1 },
  ],

  // ── ACCOUNTS ──
  "acc-1": [
    { q: "Management accounts must be issued by the:", options: ["3rd business day", "5th business day", "10th business day", "15th business day"], answer: 2 },
    { q: "Journal entries above what threshold require a secondary reviewer?", options: ["GHS 5,000", "GHS 25,000", "GHS 50,000", "GHS 500,000"], answer: 2 },
    { q: "Standard supplier payment terms are:", options: ["15 days", "30 days", "45 days", "60 days"], answer: 1 },
  ],

  // ── RISK & COMPLIANCE ──
  "rc-1": [
    { q: "The Risk Appetite Statement is approved by:", options: ["The CEO", "The Compliance team", "The Board", "External auditors"], answer: 2 },
    { q: "All policies must be reviewed:", options: ["Every 6 months", "Annually", "Every 2 years", "Every 3 years"], answer: 1 },
    { q: "Which 'line of defence' provides independent assurance?", options: ["1st line — Business units", "2nd line — Risk & Compliance", "3rd line — Internal Audit", "4th line — External Audit"], answer: 2 },
  ],
  "rc-2": [
    { q: "AML records must be retained for a minimum of:", options: ["2 years", "3 years", "5 years", "7 years"], answer: 2 },
    { q: "SARs must be submitted to the:", options: ["Line Manager", "Compliance Officer", "MLRO", "Regulator directly"], answer: 2 },
    { q: "Tipping off the subject of a SAR is:", options: ["Acceptable if done discreetly", "A criminal offense", "Allowed with manager approval", "Only restricted for external persons"], answer: 1 },
    { q: "AML records must be producible to regulators upon request within:", options: ["24 hours", "48 hours", "72 hours", "1 week"], answer: 1 },
  ],

  // ── CREDIT ──
  "cr-1": [
    { q: "A Credit Analyst may independently approve credit up to:", options: ["GHS 250,000", "GHS 500,000", "GHS 1,000,000", "GHS 2,500,000"], answer: 1 },
    { q: "Credit covenants are monitored:", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 1 },
    { q: "Covenant breaches must be reported to the Credit Manager within:", options: ["1 hour", "24 hours", "48 hours", "End of week"], answer: 1 },
  ],

  // ── INVESTMENT ──
  "inv-1": [
    { q: "Portfolio performance is measured using:", options: ["Money-weighted return", "Time-weighted return", "Simple return", "Annualized return"], answer: 1 },
    { q: "Attribution analysis is conducted:", options: ["Monthly", "Quarterly", "Semi-annually", "Annually"], answer: 1 },
    { q: "Personal account dealing requires:", options: ["Post-trade notification", "Manager notification only", "Pre-clearance", "No requirement"], answer: 2 },
  ],

  // ── MARKETING ──
  "mk-1": [
    { q: "All customer-facing financial promotions must be approved by:", options: ["Marketing Manager", "CEO", "Compliance team", "Legal team"], answer: 2 },
    { q: "All media inquiries must be directed to:", options: ["CEO", "HR", "Head of Marketing", "Any senior manager"], answer: 2 },
    { q: "Marketing campaign spend must be reported to Finance:", options: ["Weekly", "Monthly", "Quarterly", "Annually"], answer: 1 },
  ],

  // ── OPERATIONS ──
  "op-1": [
    { q: "Under the maker-checker principle, the executor and approver must be:", options: ["The same person for efficiency", "Different people", "From the same department", "Both senior managers"], answer: 1 },
    { q: "SLA breaches must be reported with root cause analysis within:", options: ["4 hours", "24 hours", "48 hours", "End of week"], answer: 1 },
    { q: "Business Continuity Plans are tested:", options: ["Monthly", "Quarterly", "Annually", "Every 2 years"], answer: 2 },
  ],
};



// ─── EXTRA ASSIGNABLE MODULES (same as before, kept client-side) ───────────────
const EXTRA_MODULES = {
  "cybersecurity-awareness": { id:"cybersecurity-awareness", title:"Cybersecurity Awareness Training", category:"Security", duration:"30 min", targetDepts:"All", content:`Cybersecurity awareness is the responsibility of every employee.\n\n**Phishing Attacks:** Phishing is the most common cyber attack. Always verify sender email addresses, hover over links before clicking, and never enter passwords via email links. Report any suspicious email to IT Security immediately.\n\n**Social Engineering:** Attackers may call pretending to be IT support or vendors. The Fund will never ask for your password over the phone or email. Always verify identities through official channels.\n\n**Password Hygiene:** Use a unique password for every system. Never share passwords. Enable multi-factor authentication on all systems that support it.\n\n**Incident Reporting:** If you suspect your account is compromised, report to IT Security immediately. Early reporting limits damage significantly.`, quiz:[{q:"What should you do if you receive a suspicious email?",options:["Click to verify","Delete it","Report to IT Security","Forward to colleagues"],answer:2},{q:"IT support will ask for your password over the phone.",options:["True","False"],answer:1},{q:"If you click a suspicious link, you should:",options:["Close browser silently","Report to IT Security immediately","Restart your computer","Wait to see what happens"],answer:1}]},
  "anti-money-laundering": { id:"anti-money-laundering", title:"AML Refresher", category:"Compliance", duration:"25 min", targetDepts:"All", content:`Anti-money laundering obligations apply to all staff.\n\n**What is Money Laundering?** The process of making illegally obtained money appear legitimate through Placement, Layering, and Integration.\n\n**Your Obligations:** You do not need certainty — a reasonable suspicion is enough to trigger a reporting obligation.\n\n**Red Flags:** Reluctance to provide ID, unusually large transactions, frequent cash transactions, requests to split transactions.\n\n**How to Report:** Submit a SAR to the MLRO. Do not discuss suspicions with the customer — this is tipping off, a criminal offence.`, quiz:[{q:"Tipping off the subject of a SAR is:",options:["Acceptable if done discreetly","A criminal offence","Required before filing","Only restricted externally"],answer:1},{q:"You only file a SAR when completely certain of money laundering.",options:["True","False"],answer:1},{q:"SARs are submitted to the:",options:["General Manager","HR Manager","MLRO","Police directly"],answer:2}]},
  "data-protection": { id:"data-protection", title:"Data Protection Essentials", category:"Compliance", duration:"20 min", targetDepts:"All", content:`Data protection is a legal obligation for all staff.\n\n**What is Personal Data?** Any information identifying a living person — names, emails, ID numbers, financial details, health records.\n\n**Your Responsibilities:** Only access data you need for your job. Do not share with unauthorised persons. Lock your screen when leaving your workstation. Report any accidental disclosure immediately.\n\n**Data Subject Rights:** Individuals have the right to access, correct, and request deletion of their data. All requests must go to HR/Compliance without delay.`, quiz:[{q:"A company's registered address is personal data.",options:["True","False"],answer:1},{q:"If you accidentally send personal data to the wrong person:",options:["Delete the sent email","Report immediately","Wait to see if they mention it","Only report if sensitive"],answer:1},{q:"Personal data should be kept:",options:["Indefinitely","Only as long as necessary","Minimum 10 years","Until employee leaves"],answer:1}]},
  "customer-service": { id:"customer-service", title:"Customer Service Excellence", category:"Professional Development", duration:"20 min", targetDepts:"All", content:`Exceptional service is central to the Teachers Fund's mission.\n\n**Service Standards:** Always greet members warmly. Listen actively. Use clear, jargon-free language. Give realistic timeframes and follow through.\n\n**Handling Complaints:** Thank the member for raising the issue. Remain calm. Acknowledge frustration. Investigate before responding. Escalate issues beyond your authority.\n\n**Going the Extra Mile:** Follow up after resolving issues, proactively inform members of relevant changes, and simplify processes where possible.`, quiz:[{q:"When a member complains, first:",options:["Defend the Fund","Thank them for raising it","Transfer them","Ask them to write in"],answer:1},{q:"Technical jargon is acceptable when explaining Fund matters.",options:["True","False"],answer:1},{q:"If you cannot resolve an issue immediately:",options:["Ask them to call back","Give a realistic timeframe and follow through","Escalate to General Manager","Advise them to visit in person"],answer:1}]},
  "workplace-fire-safety": { id:"workplace-fire-safety", title:"Workplace Fire Safety", category:"Health & Safety", duration:"15 min", targetDepts:"All", content:`Fire safety is everyone's responsibility.\n\n**Prevention:** Never leave electrical equipment unattended. Do not overload power sockets. Report all hazards to Facilities immediately.\n\n**Evacuation:** On hearing the alarm, stop immediately. Do not collect belongings. Walk to the nearest fire exit. Do not use lifts. Go to the assembly point.\n\n**Fire Marshals:** Identified by hi-vis vests. Follow their instructions at all times. Do not re-enter the building until authorised.`, quiz:[{q:"On hearing the fire alarm, you should first:",options:["Gather belongings","Finish your task","Stop and go to nearest fire exit","Call a colleague"],answer:2},{q:"You may use the lift to evacuate.",options:["True","False"],answer:1},{q:"Return to the building when:",options:["After 10 minutes","Authorised by Fire Marshal","No smoke is visible","At your own discretion"],answer:1}]},
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function shuffleWithTracking(questions) {
  return questions.map(q => {
    const indexed = q.options.map((opt, i) => ({ opt, isCorrect: i === q.answer }));
    for (let i = indexed.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [indexed[i], indexed[j]] = [indexed[j], indexed[i]]; }
    const newAnswer = indexed.findIndex(x => x.isCorrect);
    return { q: q.q, options: indexed.map(x => x.opt), answer: newAnswer };
  });
}

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const ProgressBar = ({ value, max, color = "#1a5276" }) => (
  <div style={{ background: "#e8ecf0", borderRadius: 4, height: 6, overflow: "hidden" }}>
    <div style={{ width: `${Math.min((value / max) * 100, 100)}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.4s ease" }} />
  </div>
);
const Badge = ({ children, color = "#1a5276" }) => (
  <span style={{ background: color+"18", color, border:`1px solid ${color}33`, borderRadius:20, padding:"2px 10px", fontSize:11, fontWeight:600, letterSpacing:0.5 }}>{children}</span>
);
const RoleBadge = ({ role }) => {
  const map = { sysadmin:["#7d3c98","System Admin"], hradmin:["#1a5276","HR Admin"], employee:["#1a7a4a","Employee"] };
  const [color, label] = map[role] || ["#888", role];
  return <Badge color={color}>{label}</Badge>;
};

// ─── FORCE PASSWORD CHANGE SCREEN ─────────────────────────────────────────────
function ChangePasswordScreen({ onSuccess }) {
  const [form, setForm] = useState({ newPass: "", confirmPass: "", show: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError("");
    if (form.newPass.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (form.newPass !== form.confirmPass) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const { token } = await api.changePassword(form.newPass);
      api.setToken(token);
      onSuccess();
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh", background:"#f0f3f7", display:"flex", flexDirection:"column" }}>
      <div style={{ background:"#1a2533", padding:"0 32px", height:64, display:"flex", alignItems:"center" }}>
        <span style={{ color:"#fff", fontWeight:700, fontSize:18 }}>◈ OnboardIQ</span>
      </div>
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
        <div style={{ maxWidth:420, width:"100%" }}>
          <div style={{ background:"#fff8e1", border:"1px solid #f0c040", borderRadius:10, padding:"14px 18px", marginBottom:20 }}>
            <p style={{ margin:0, fontWeight:700, color:"#7d4e0f", fontSize:14 }}>Action Required: Set Your Password</p>
            <p style={{ margin:"6px 0 0", fontSize:13, color:"#7d4e0f" }}>Your account was created with a temporary password. Please set your own secure password to continue.</p>
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", padding:32, boxShadow:"0 4px 20px rgba(0,0,0,0.06)" }}>
            <h2 style={{ fontSize:20, color:"#1a2533", margin:"0 0 20px" }}>Set Your New Password</h2>
            {error && <div style={{ background:"#fff5f5", border:"1px solid #fcc", borderRadius:8, padding:"10px 14px", marginBottom:16, color:"#c0392b", fontSize:13 }}>{error}</div>}
            {[{label:"New Password", key:"newPass"}, {label:"Confirm Password", key:"confirmPass"}].map(f => (
              <div key={f.key} style={{ marginBottom:16 }}>
                <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>{f.label}</label>
                <div style={{ position:"relative" }}>
                  <input type={form.show ? "text" : "password"} value={form[f.key]} onChange={e => setForm({...form, [f.key]:e.target.value})} onKeyDown={e => e.key==="Enter" && handleSubmit()}
                    style={{ width:"100%", padding:"11px 44px 11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }} />
                  {f.key === "newPass" && <button onClick={() => setForm({...form, show:!form.show})} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#888", fontSize:11, fontWeight:600 }}>{form.show?"HIDE":"SHOW"}</button>}
                </div>
              </div>
            ))}
            <p style={{ fontSize:12, color:"#888", margin:"0 0 20px" }}>Minimum 8 characters. Choose something secure that only you know.</p>
            <button onClick={handleSubmit} disabled={loading} style={{ width:"100%", background:loading?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:8, padding:"13px", fontSize:15, fontWeight:700, cursor:loading?"not-allowed":"pointer" }}>
              {loading ? "Saving..." : "Set Password & Continue →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MINI QUIZ (per-module, 100% required) ────────────────────────────────────
function MiniQuiz({ questions, moduleTitle, onPass, userId, moduleId, section }) {
  const [shuffled] = useState(() => shuffleWithTracking(questions));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [wrongIndexes, setWrongIndexes] = useState([]);

  const handleNext = () => {
    if (selected === null) return;
    const newAnswers = [...answers, selected];
    if (current < shuffled.length - 1) { setAnswers(newAnswers); setSelected(null); setCurrent(current+1); }
    else {
      const wrong = newAnswers.reduce((acc,a,i) => a !== shuffled[i].answer ? [...acc,i] : acc, []);
      setWrongIndexes(wrong); setSubmitted(true);
      const wrongQs = wrong.map(i => ({ question: shuffled[i].q, your_answer: shuffled[i].options[newAnswers[i]], correct_answer: shuffled[i].options[shuffled[i].answer] }));
      api.saveProgress({ section, module_id: moduleId, status: wrong.length === 0 ? "passed" : "failed", score: shuffled.length - wrong.length, total_questions: shuffled.length, wrong_questions: wrongQs }).catch(()=>{});
    }
  };

  const passed = submitted && wrongIndexes.length === 0;
  const handleRetake = () => { setCurrent(0); setSelected(null); setAnswers([]); setSubmitted(false); setWrongIndexes([]); };

  if (submitted) return (
    <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:32, maxWidth:600, margin:"24px auto" }}>
      <div style={{ textAlign:"center", marginBottom:20 }}>
        <h3 style={{ fontSize:20, color:passed?"#1a7a4a":"#c0392b", margin:"0 0 8px" }}>{passed ? "All correct! Well done." : `${wrongIndexes.length} incorrect — review and retry`}</h3>
        <p style={{ color:"#666", fontSize:14, margin:0 }}>{passed ? "You may continue." : "You must answer all questions correctly to proceed."}</p>
      </div>
      {!passed && wrongIndexes.map(i => (
        <div key={i} style={{ background:"#fff5f5", border:"1px solid #fcc", borderRadius:8, padding:"12px 16px", marginBottom:10 }}>
          <p style={{ margin:"0 0 4px", fontWeight:600, fontSize:13, color:"#c0392b" }}>{shuffled[i].q}</p>
          <p style={{ margin:"0 0 2px", fontSize:13, color:"#888" }}>Your answer: <span style={{ color:"#c0392b" }}>{shuffled[i].options[answers[i]]}</span></p>
          <p style={{ margin:0, fontSize:13, color:"#1a7a4a" }}>Correct: <strong>{shuffled[i].options[shuffled[i].answer]}</strong></p>
        </div>
      ))}
      <div style={{ textAlign:"center", marginTop:20 }}>
        {passed ? <button onClick={onPass} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 28px", fontSize:14, fontWeight:600, cursor:"pointer" }}>Continue →</button>
          : <button onClick={handleRetake} style={{ background:"#c0392b", color:"#fff", border:"none", borderRadius:6, padding:"11px 28px", fontSize:14, fontWeight:600, cursor:"pointer" }}>Retake Quiz</button>}
      </div>
    </div>
  );

  const q = shuffled[current];
  return (
    <div style={{ background:"#f8f9fb", border:"1px solid #e2e8f0", borderRadius:12, padding:28, maxWidth:600, margin:"24px auto" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <p style={{ margin:0, fontSize:12, fontWeight:700, letterSpacing:1, color:"#1a5276" }}>MODULE CHECK — {moduleTitle.toUpperCase()}</p>
        <span style={{ fontSize:12, color:"#888" }}>{current+1} / {shuffled.length}</span>
      </div>
      <ProgressBar value={current+1} max={shuffled.length} />
      <p style={{ fontSize:15, fontWeight:600, color:"#1a2533", margin:"20px 0 16px", lineHeight:1.6 }}>{q.q}</p>
      <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
        {q.options.map((opt,i) => <button key={i} onClick={() => setSelected(i)} style={{ textAlign:"left", padding:"11px 16px", borderRadius:8, border:`2px solid ${selected===i?"#1a5276":"#dde3ea"}`, background:selected===i?"#1a527610":"#fff", color:"#1a2533", fontSize:13, cursor:"pointer", fontWeight:selected===i?600:400, transition:"all 0.15s" }}>{opt}</button>)}
      </div>
      <button onClick={handleNext} disabled={selected===null} style={{ marginTop:20, background:selected!==null?"#1a5276":"#ccc", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:13, fontWeight:600, cursor:selected!==null?"pointer":"not-allowed" }}>{current<shuffled.length-1?"Next →":"Submit"}</button>
    </div>
  );
}

// ─── MAIN FINAL QUIZ ──────────────────────────────────────────────────────────
function MainQuiz({ questions, title, section, onComplete }) {
  const [shuffled] = useState(() => shuffleWithTracking(questions));
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);

  const handleNext = () => {
    if (selected === null) return;
    const newAnswers = [...answers, selected];
    if (current < shuffled.length-1) { setAnswers(newAnswers); setSelected(null); setCurrent(current+1); }
    else {
      const correct = newAnswers.filter((a,i) => a === shuffled[i].answer).length;
      setScore(correct); setSubmitted(true);
      const passed = correct >= Math.ceil(shuffled.length * 0.7);
      api.saveProgress({ section, module_id:"final_quiz", status: passed?"passed":"failed", score:correct, total_questions:shuffled.length }).catch(()=>{});
    }
  };

  const passed = score !== null && score >= Math.ceil(shuffled.length * 0.7);

  if (submitted) return (
    <div style={{ textAlign:"center", padding:"40px 20px" }}>
      <h3 style={{ fontSize:22, color:passed?"#1a7a4a":"#c0392b", marginBottom:8 }}>{passed?"Final Quiz Passed!":"Final Quiz Not Passed"}</h3>
      <p style={{ color:"#555", marginBottom:8 }}>You scored <strong>{score}/{shuffled.length}</strong></p>
      <p style={{ color:"#777", fontSize:14, marginBottom:28 }}>{passed?"Outstanding. You have completed all requirements.":"A passing score of 70% is required. Please review and try again."}</p>
      <button onClick={() => onComplete(passed)} style={{ background:passed?"#1a5276":"#c0392b", color:"#fff", border:"none", borderRadius:6, padding:"12px 32px", fontSize:14, fontWeight:600, cursor:"pointer" }}>{passed?"Continue →":"Retake Quiz"}</button>
    </div>
  );

  const q = shuffled[current];
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h3 style={{ fontSize:16, color:"#1a5276", margin:0 }}>{title} — Final Quiz</h3>
        <span style={{ fontSize:13, color:"#888" }}>Question {current+1} of {shuffled.length}</span>
      </div>
      <ProgressBar value={current+1} max={shuffled.length} />
      <p style={{ fontSize:16, fontWeight:600, color:"#1a2533", lineHeight:1.6, margin:"28px 0 20px" }}>{q.q}</p>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {q.options.map((opt,i) => <button key={i} onClick={() => setSelected(i)} style={{ textAlign:"left", padding:"13px 18px", borderRadius:8, border:`2px solid ${selected===i?"#1a5276":"#dde3ea"}`, background:selected===i?"#1a527610":"#fff", color:"#1a2533", fontSize:14, cursor:"pointer", fontWeight:selected===i?600:400, transition:"all 0.15s" }}>{opt}</button>)}
      </div>
      <button onClick={handleNext} disabled={selected===null} style={{ marginTop:24, background:selected!==null?"#1a5276":"#ccc", color:"#fff", border:"none", borderRadius:6, padding:"12px 28px", fontSize:14, fontWeight:600, cursor:selected!==null?"pointer":"not-allowed" }}>{current<shuffled.length-1?"Next Question →":"Submit Final Quiz"}</button>
    </div>
  );
}

// ─── POLICY MODULE ────────────────────────────────────────────────────────────
function PolicyModule({ userId, onComplete, initialPassedMinis = [], onMiniPass }) {
  const [policyIdx, setPolicyIdx] = useState(0);
  const [passedMinis, setPassedMinis] = useState(initialPassedMinis);
  const [showMini, setShowMini] = useState(false);
  const [showFinal, setShowFinal] = useState(false);

  // Sync if parent passes updated initialPassedMinis (e.g. after DB reload)
  useEffect(() => {
    setPassedMinis(prev => {
      const merged = [...new Set([...prev, ...initialPassedMinis])];
      return merged.length !== prev.length ? merged : prev;
    });
  }, [initialPassedMinis.length]); // eslint-disable-line

  const policy = COMPANY_POLICIES[policyIdx];
  const currentPassed = passedMinis.includes(policy.id);
  const allPassed = passedMinis.length === COMPANY_POLICIES.length;

  const handleMiniPass = (id) => {
    if (!passedMinis.includes(id)) {
      setPassedMinis(prev => [...prev, id]);
      onMiniPass && onMiniPass(id);
    }
    setShowMini(false);
  };

  if (showFinal) return (
    <div style={{ maxWidth:720, margin:"0 auto" }}>
      <MainQuiz questions={POLICY_QUIZ} title="Company Policies" section="policies" onComplete={passed => { if(passed) onComplete(); else setShowFinal(false); }} />
    </div>
  );

  return (
    <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:24, maxWidth:960, margin:"0 auto" }}>
      <div>
        <p style={{ fontSize:12, fontWeight:700, color:"#888", letterSpacing:1, marginBottom:12 }}>POLICIES</p>
        {COMPANY_POLICIES.map((p,i) => (
          <button key={p.id} onClick={() => { setPolicyIdx(i); setShowMini(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 14px", borderRadius:8, border:"none", background:policyIdx===i?"#1a527618":"transparent", color:policyIdx===i?"#1a5276":"#444", fontSize:13, fontWeight:policyIdx===i?600:400, cursor:"pointer", marginBottom:4 }}>
            {passedMinis.includes(p.id) && <span style={{ marginRight:6, color:"#1a7a4a" }}>✓</span>}{p.title}
          </button>
        ))}
        <div style={{ marginTop:20, padding:"12px 14px", background:"#f4f6f8", borderRadius:8 }}>
          <ProgressBar value={passedMinis.length} max={COMPANY_POLICIES.length} />
          <p style={{ fontSize:12, color:"#888", marginTop:6, marginBottom:0 }}>{passedMinis.length}/{COMPANY_POLICIES.length} completed</p>
        </div>
      </div>
      <div>
        {!showMini ? (
          <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", padding:32 }}>
            <h2 style={{ fontSize:20, color:"#1a2533", marginBottom:20 }}>{policy.title}</h2>
            <div style={{ lineHeight:1.9, color:"#3d4a5c", fontSize:14 }}>
              {policy.content.split("\n\n").map((para,i) => (
                <div key={i} style={{ marginBottom:16 }}>
                  {para.startsWith("**") ? <p style={{ margin:0 }}><strong style={{ color:"#1a2533" }}>{para.slice(2,para.indexOf("**",2))}</strong>{para.slice(para.indexOf("**",2)+2)}</p> : <p style={{ margin:0 }}>{para}</p>}
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:12, marginTop:28, paddingTop:20, borderTop:"1px solid #e2e8f0", flexWrap:"wrap" }}>
              {!currentPassed && MODULE_QUIZZES[policy.id] && <button onClick={() => setShowMini(true)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Take Module Quiz →</button>}
              {currentPassed && policyIdx < COMPANY_POLICIES.length-1 && <button onClick={() => { setPolicyIdx(policyIdx+1); setShowMini(false); }} style={{ background:"transparent", color:"#1a5276", border:"2px solid #1a5276", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Next Policy →</button>}
              {currentPassed && <span style={{ color:"#1a7a4a", fontWeight:700, fontSize:13, alignSelf:"center" }}>✓ Passed</span>}
              {allPassed && <button onClick={() => setShowFinal(true)} style={{ background:"#1a7a4a", color:"#fff", border:"none", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Take Final Policy Quiz →</button>}
            </div>
          </div>
        ) : (
          <MiniQuiz questions={MODULE_QUIZZES[policy.id]||[]} moduleTitle={policy.title} userId={userId} moduleId={policy.id} section="policies"
            onPass={() => handleMiniPass(policy.id)} />
        )}
      </div>
    </div>
  );
}

// ─── DEPT MODULE ──────────────────────────────────────────────────────────────
function DeptModule({ dept, userId, assignedExtras, onComplete, alreadyCompleted, initialPassedMinis = [], onMiniPass }) {
  const modules = DEPT_MODULES[dept] || [];
  const quiz = DEPT_QUIZZES[dept] || [];
  const extraModules = (assignedExtras||[]).map(id => EXTRA_MODULES[id]).filter(Boolean);

  // If already completed core training, only show extra modules
  const allModules = alreadyCompleted ? extraModules : [...modules, ...extraModules];

  const [moduleIdx, setModuleIdx] = useState(0);
  const [passedMinis, setPassedMinis] = useState(initialPassedMinis);
  const [showMini, setShowMini] = useState(false);
  const [showFinal, setShowFinal] = useState(false);

  // Sync if parent passes updated initialPassedMinis
  useEffect(() => {
    setPassedMinis(prev => {
      const merged = [...new Set([...prev, ...initialPassedMinis])];
      return merged.length !== prev.length ? merged : prev;
    });
  }, [initialPassedMinis.length]); // eslint-disable-line

  const handleMiniPass = (id) => {
    if (!passedMinis.includes(id)) {
      setPassedMinis(prev => [...prev, id]);
      onMiniPass && onMiniPass(id);
    }
    setShowMini(false);
  };

  if (!allModules.length) return <div style={{ textAlign:"center", padding:60 }}><p style={{ color:"#888" }}>No modules configured yet.</p></div>;

  const mod = allModules[moduleIdx];
  const isExtra = !!EXTRA_MODULES[mod.id];
  const modQuiz = isExtra ? mod.quiz : (MODULE_QUIZZES[mod.id]||[]);
  const currentPassed = passedMinis.includes(mod.id);
  const allExtrasPassedOrNone = extraModules.length === 0 || extraModules.every(m => passedMinis.includes(m.id));
  // Only show final quiz if NOT already completed core (first-time completers need the dept final quiz)
  const allPassed = !alreadyCompleted && passedMinis.length === allModules.length;
  // For already-completed users, mark done when all extras passed
  const extrasAllDone = alreadyCompleted && allExtrasPassedOrNone && passedMinis.length === extraModules.length;

  if (showFinal) return (
    <div style={{ maxWidth:720, margin:"0 auto" }}>
      <MainQuiz questions={quiz} title={`${dept} Department`} section="dept_training" onComplete={passed => { if(passed) onComplete(); else setShowFinal(false); }} />
    </div>
  );

  return (
    <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:24, maxWidth:960, margin:"0 auto" }}>
      <div>
        {alreadyCompleted && (
          <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:8, padding:"10px 14px", marginBottom:14 }}>
            <p style={{ margin:0, fontSize:12, fontWeight:600, color:"#1a7a4a" }}>✓ Core training complete</p>
            <p style={{ margin:"4px 0 0", fontSize:11, color:"#888" }}>New modules assigned below</p>
          </div>
        )}
        <p style={{ fontSize:12, fontWeight:700, color:"#888", letterSpacing:1, marginBottom:12 }}>MODULES</p>
        {allModules.map((m,i) => (
          <button key={m.id} onClick={() => { setModuleIdx(i); setShowMini(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 14px", borderRadius:8, border:"none", background:moduleIdx===i?"#1a527618":"transparent", color:moduleIdx===i?"#1a5276":"#444", fontSize:13, fontWeight:moduleIdx===i?600:400, cursor:"pointer", marginBottom:4 }}>
            {passedMinis.includes(m.id) && <span style={{ marginRight:6, color:"#1a7a4a" }}>✓</span>}
            {m.title}
            {EXTRA_MODULES[m.id] && <span style={{ marginLeft:6, fontSize:10, background:"#d68910", color:"#fff", borderRadius:10, padding:"1px 6px" }}>NEW</span>}
            <span style={{ display:"block", fontSize:11, color:"#999", marginTop:2 }}>{m.duration}</span>
          </button>
        ))}
        <div style={{ marginTop:20, padding:"12px 14px", background:"#f4f6f8", borderRadius:8 }}>
          <ProgressBar value={passedMinis.length} max={allModules.length} />
          <p style={{ fontSize:12, color:"#888", marginTop:6, marginBottom:0 }}>{passedMinis.length}/{allModules.length} completed</p>
        </div>
      </div>
      <div>
        {!showMini ? (
          <div style={{ background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", padding:32 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
              <h2 style={{ fontSize:20, color:"#1a2533", margin:0 }}>{mod.title}</h2>
              {isExtra && <Badge color="#d68910">{EXTRA_MODULES[mod.id]?.category}</Badge>}
            </div>
            <div style={{ marginBottom:20 }}><Badge>{mod.duration}</Badge></div>
            <div style={{ lineHeight:1.9, color:"#3d4a5c", fontSize:14 }}>
              {mod.content.split("\n\n").map((para,i) => (
                <div key={i} style={{ marginBottom:16 }}>
                  {para.startsWith("**") ? <p style={{ margin:0 }}><strong style={{ color:"#1a2533" }}>{para.slice(2,para.indexOf("**",2))}</strong>{para.slice(para.indexOf("**",2)+2)}</p> : <p style={{ margin:0 }}>{para}</p>}
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:12, marginTop:28, paddingTop:20, borderTop:"1px solid #e2e8f0", flexWrap:"wrap" }}>
              {!currentPassed && modQuiz.length>0 && (
                <button onClick={() => setShowMini(true)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Take Module Quiz →</button>
              )}
              {currentPassed && moduleIdx < allModules.length-1 && (
                <button onClick={() => { setModuleIdx(moduleIdx+1); setShowMini(false); }} style={{ background:"transparent", color:"#1a5276", border:"2px solid #1a5276", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Next Module →</button>
              )}
              {currentPassed && <span style={{ color:"#1a7a4a", fontWeight:700, fontSize:13, alignSelf:"center" }}>✓ Passed</span>}
              {/* First-time completers see final dept quiz */}
              {allPassed && !alreadyCompleted && (
                <button onClick={() => setShowFinal(true)} style={{ background:"#1a7a4a", color:"#fff", border:"none", borderRadius:6, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Take Final Department Quiz →</button>
              )}
              {/* Already-completed users just get a "Done" confirmation when extras are finished */}
              {extrasAllDone && alreadyCompleted && passedMinis.length > 0 && (
                <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:8, padding:"12px 18px" }}>
                  <p style={{ margin:0, fontWeight:700, fontSize:14, color:"#1a7a4a" }}>All new modules complete!</p>
                  <p style={{ margin:"4px 0 0", fontSize:12, color:"#666" }}>Great work. Your progress has been recorded.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <MiniQuiz questions={modQuiz} moduleTitle={mod.title} userId={userId} moduleId={mod.id} section="dept_training"
            onPass={() => handleMiniPass(mod.id)} />
        )}
      </div>
    </div>
  );
}

// ─── CERTIFICATE ──────────────────────────────────────────────────────────────
function Certificate({ name, dept, email }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const issueDate = new Date().toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" });

  const handleSend = async () => {
    setSending(true); setError("");
    try { await api.sendCertificate(); setSent(true); }
    catch(e) { setError(e.message); }
    finally { setSending(false); }
  };

  return (
    <div style={{ maxWidth:720, margin:"20px auto" }}>
      <div style={{ background:"#fff", border:"3px solid #1a5276", borderRadius:16, padding:"56px 64px", textAlign:"center", position:"relative", boxShadow:"0 8px 40px rgba(26,82,118,0.1)" }}>
        <div style={{ position:"absolute", top:16, left:24, right:24, height:2, background:"linear-gradient(90deg,#1a5276,#2e86c1,#1a5276)", borderRadius:2 }} />
        <div style={{ position:"absolute", bottom:16, left:24, right:24, height:2, background:"linear-gradient(90deg,#1a5276,#2e86c1,#1a5276)", borderRadius:2 }} />
        <p style={{ fontSize:11, fontWeight:700, letterSpacing:3, color:"#888", marginBottom:16 }}>CERTIFICATE OF COMPLETION</p>
        <p style={{ fontSize:15, color:"#555", marginBottom:8 }}>This certifies that</p>
        <h2 style={{ fontSize:32, color:"#1a5276", fontFamily:"Georgia,serif", margin:"0 0 8px" }}>{name}</h2>
        <p style={{ fontSize:15, color:"#555", marginBottom:4 }}>has successfully completed the</p>
        <p style={{ fontSize:18, fontWeight:700, color:"#1a2533", marginBottom:4 }}>New Employee Onboarding Programme</p>
        <p style={{ fontSize:15, color:"#555", marginBottom:24 }}>including Company Policies and <strong>{dept}</strong> Department Training</p>
        <div style={{ borderTop:"1px dashed #dde3ea", paddingTop:20, fontSize:13, color:"#888" }}>Issued: {issueDate}</div>
      </div>
      <div style={{ marginTop:24, background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:"20px 24px" }}>
        <p style={{ margin:"0 0 8px", fontWeight:600, fontSize:15, color:"#1a2533" }}>Send Certificate to Email</p>
        <p style={{ margin:"0 0 16px", fontSize:13, color:"#666" }}>Your certificate will be sent to <strong>{email}</strong></p>
        {sent ? <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:8, padding:"12px 16px", color:"#1a7a4a", fontWeight:600, fontSize:14 }}>Certificate sent successfully to {email}</div>
          : <>
            <button onClick={handleSend} disabled={sending} style={{ background:sending?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:sending?"not-allowed":"pointer" }}>{sending?"Sending...":"Send to My Email"}</button>
            {error && <p style={{ color:"#c0392b", fontSize:13, marginTop:8 }}>{error}</p>}
          </>}
      </div>
    </div>
  );
}

// ─── EMPLOYEE DETAIL (admin view) ─────────────────────────────────────────────
function EmployeeDetail({ emp, onBack, currentUserRole }) {
  const [tab, setTab] = useState("activity");
  const [activity, setActivity] = useState([]);
  const [progress, setProgress] = useState({ progress:[], assigned_modules:[] });
  const [cmsCourses, setCmsCourses] = useState([]);       // all available CMS courses
  const [cmsUserData, setCmsUserData] = useState(null);   // this employee's CMS analytics
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [resetResult, setResetResult] = useState(null);
  const [newUserForm, setNewUserForm] = useState({ email:"", name:"", department:DEPARTMENTS[0], role:"employee" });

  const loadAll = useCallback(async () => {
    try {
      const [act, prog, courses, userData] = await Promise.all([
        api.getUserActivity(emp.id),
        api.getUserProgress(emp.id),
        api.getCourses(),
        api.getCmsUserAnalytics(emp.id),
      ]);
      setActivity(act);
      setProgress(prog);
      setCmsCourses(courses);
      setCmsUserData(userData);
    } catch {}
    finally { setLoading(false); }
  }, [emp.id]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const showMsg = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),5000); };

  // Legacy extra module handlers (hardcoded EXTRA_MODULES system)
  const handleAssign = async (moduleId) => {
    try { await api.assignModule(emp.id, moduleId); showMsg(`"${EXTRA_MODULES[moduleId]?.title}" assigned.`); const p = await api.getUserProgress(emp.id); setProgress(p); }
    catch(e) { showMsg(e.message,"error"); }
  };
  const handleRemove = async (moduleId) => {
    try { await api.removeModule(emp.id, moduleId); showMsg("Module removed."); const p = await api.getUserProgress(emp.id); setProgress(p); }
    catch(e) { showMsg(e.message,"error"); }
  };

  // CMS course handlers
  const handleAssignCms = async (courseId) => {
    try {
      await api.assignCourseToUser(emp.id, courseId);
      const course = cmsCourses.find(c => c.id === courseId);
      showMsg(`"${course?.title}" assigned. ${emp.name.split(" ")[0]} will see it on their next login.`);
      const userData = await api.getCmsUserAnalytics(emp.id);
      setCmsUserData(userData);
    } catch(e) { showMsg(e.message,"error"); }
  };
  const handleRemoveCms = async (courseId) => {
    try {
      await api.removeCourseFromUser(emp.id, courseId);
      showMsg("Course removed.");
      const userData = await api.getCmsUserAnalytics(emp.id);
      setCmsUserData(userData);
    } catch(e) { showMsg(e.message,"error"); }
  };

  const handleResetPassword = async () => {
    try { const r = await api.resetPassword(emp.id); setResetResult(r); }
    catch(e) { showMsg(e.message,"error"); }
  };

  const assignedLegacyIds = progress.assigned_modules.map(m => m.module_id);
  // CMS courses this employee has been individually assigned or has via dept
  const assignedCmsIds = (cmsUserData?.records || []).map(r => r.course_id);
  const failLogs = activity.filter(l => l.type === "quiz_fail");

  const tabs = [
    { id:"activity", label:"Training Activity" },
    { id:"wrong", label:`Quiz Failures (${failLogs.length})` },
    { id:"assign", label:"Assign Training" },
    ...(currentUserRole==="sysadmin" ? [{id:"account",label:"Account Management"}] : []),
  ];

  return (
    <div style={{ maxWidth:900, margin:"0 auto" }}>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0, marginBottom:20 }}>← Back to Employee List</button>
      <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:28, marginBottom:24 }}>
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:20 }}>
          <div style={{ width:52, height:52, borderRadius:"50%", background:"#1a527622", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:700, color:"#1a5276" }}>{emp.name.split(" ").map(n=>n[0]).join("")}</div>
          <div>
            <h2 style={{ margin:0, fontSize:20, color:"#1a2533" }}>{emp.name}</h2>
            <div style={{ display:"flex", gap:8, marginTop:4 }}><Badge>{emp.department}</Badge><RoleBadge role={emp.role}/></div>
            <p style={{ margin:"4px 0 0", fontSize:12, color:"#888" }}>{emp.email}</p>
          </div>
        </div>
      </div>
      <div style={{ display:"flex", gap:4, borderBottom:"2px solid #e2e8f0" }}>
        {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding:"10px 18px", border:"none", background:"none", fontSize:13, fontWeight:tab===t.id?700:400, color:tab===t.id?"#1a5276":"#666", borderBottom:`3px solid ${tab===t.id?"#1a5276":"transparent"}`, cursor:"pointer", marginBottom:-2 }}>{t.label}</button>)}
      </div>
      <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderTop:"none", borderRadius:"0 0 12px 12px", padding:24 }}>
        {loading && <p style={{ color:"#aaa", textAlign:"center", padding:32 }}>Loading...</p>}
        {!loading && tab === "activity" && (
          activity.length === 0 ? <p style={{ color:"#aaa", textAlign:"center", padding:32 }}>No training activity yet.</p>
          : activity.map((e,i) => (
            <div key={e.id} style={{ display:"flex", gap:14, padding:"12px 0", borderBottom:i<activity.length-1?"1px solid #f0f3f6":"none" }}>
              <div style={{ width:10, height:10, borderRadius:"50%", marginTop:5, flexShrink:0, background:e.type==="module_pass"||e.type==="final_pass"?"#1a7a4a":e.type==="quiz_fail"?"#c0392b":"#1a5276" }} />
              <div><p style={{ margin:0, fontSize:14, color:"#1a2533" }}>{e.detail}</p><p style={{ margin:"2px 0 0", fontSize:12, color:"#aaa" }}>{e.created_at}</p></div>
            </div>
          ))
        )}
        {!loading && tab === "wrong" && (
          failLogs.length === 0 ? <p style={{ color:"#aaa", textAlign:"center", padding:32 }}>No quiz failures recorded.</p>
          : failLogs.map((e,i) => (
            <div key={e.id} style={{ background:"#fff8f8", border:"1px solid #fdd", borderRadius:8, padding:"14px 16px", marginBottom:12 }}>
              <p style={{ margin:"0 0 6px", fontWeight:600, fontSize:14, color:"#c0392b" }}>{e.detail}</p>
              {e.metadata && (() => { try { return JSON.parse(e.metadata).map((w,j) => <p key={j} style={{ margin:"2px 0", fontSize:13, color:"#666" }}>Q: {w.question} — <span style={{ color:"#c0392b" }}>{w.your_answer}</span> (correct: <span style={{ color:"#1a7a4a" }}>{w.correct_answer}</span>)</p>); } catch { return null; } })()}
              <p style={{ margin:"6px 0 0", fontSize:12, color:"#aaa" }}>{e.created_at}</p>
            </div>
          ))
        )}
        {!loading && tab === "assign" && (
          <div>
            {msg.text && <div style={{ background:msg.type==="error"?"#fff5f5":"#f0faf4", border:`1px solid ${msg.type==="error"?"#fcc":"#a8dfc0"}`, borderRadius:8, padding:"10px 14px", marginBottom:16, color:msg.type==="error"?"#c0392b":"#1a7a4a", fontSize:13, fontWeight:600 }}>{msg.text}</div>}

            {/* ── CMS Courses (database courses) ── */}
            <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 6px" }}>ASSIGNED COURSES</p>
            <p style={{ fontSize:13, color:"#666", margin:"0 0 12px" }}>
              Courses created in Course Management. Assigned courses appear on the employee's dashboard.
            </p>

            {cmsUserData?.records?.length > 0 ? (
              <div style={{ marginBottom:20 }}>
                {cmsUserData.records.map(r => (
                  <div key={r.course_id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:8, padding:"12px 16px", marginBottom:8 }}>
                    <div>
                      <p style={{ margin:0, fontWeight:600, fontSize:14, color:"#1a2533" }}>{r.title}</p>
                      <div style={{ display:"flex", gap:10, marginTop:4 }}>
                        <span style={{ fontSize:11, color:"#888" }}>{r.category}</span>
                        <span style={{ fontSize:11, color:"#888" }}>·</span>
                        <span style={{ fontSize:11, color:"#888" }}>Time spent: {r.time_display || "0m"}</span>
                        <span style={{ fontSize:11, color:"#888" }}>·</span>
                        <span style={{ fontSize:11, fontWeight:600, color:r.quiz_passed?"#1a7a4a":"#d68910" }}>{r.quiz_passed ? "✓ Quiz passed" : "Quiz pending"}</span>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveCms(r.course_id)} style={{ background:"transparent", border:"1px solid #fcc", color:"#c0392b", borderRadius:6, padding:"5px 12px", fontSize:12, cursor:"pointer", flexShrink:0 }}>Remove</button>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color:"#aaa", fontSize:13, marginBottom:20 }}>No courses assigned yet.</p>
            )}

            <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 10px" }}>AVAILABLE COURSES TO ASSIGN</p>
            {cmsCourses.filter(c => c.is_active).length === 0 ? (
              <div style={{ background:"#f8f9fb", border:"1px solid #e2e8f0", borderRadius:8, padding:"14px 16px", marginBottom:20 }}>
                <p style={{ margin:0, fontSize:13, color:"#888" }}>No active courses available. Create courses in the Course Management tab first.</p>
              </div>
            ) : (
              <div style={{ marginBottom:24 }}>
                {cmsCourses.filter(c => c.is_active).map(c => {
                  const isAssigned = assignedCmsIds.includes(c.id);
                  return (
                    <div key={c.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:isAssigned?"#f0faf4":"#fff", border:`1px solid ${isAssigned?"#a8dfc0":"#e2e8f0"}`, borderRadius:8, padding:"12px 16px", marginBottom:8 }}>
                      <div>
                        <p style={{ margin:0, fontWeight:600, fontSize:14, color:"#1a2533" }}>{c.title}</p>
                        <div style={{ display:"flex", gap:8, marginTop:3 }}>
                          <Badge color={c.content_type==="video"?"#c0392b":"#1a5276"}>{c.content_type}</Badge>
                          <span style={{ fontSize:11, color:"#888", alignSelf:"center" }}>{c.category} · {c.estimated_duration_mins} min</span>
                        </div>
                      </div>
                      {isAssigned
                        ? <span style={{ color:"#1a7a4a", fontWeight:600, fontSize:13, flexShrink:0 }}>✓ Assigned</span>
                        : <button onClick={() => handleAssignCms(c.id)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"7px 16px", fontSize:13, fontWeight:600, cursor:"pointer", flexShrink:0 }}>Assign</button>}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── Legacy hardcoded extra modules ── */}
            {Object.keys(EXTRA_MODULES).length > 0 && (
              <>
                <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"20px 0 6px", paddingTop:20, borderTop:"1px solid #f0f3f6" }}>LEGACY MODULES</p>
                <p style={{ fontSize:12, color:"#aaa", margin:"0 0 10px" }}>Built-in training modules (hardcoded). Use Course Management for new content.</p>
                {Object.values(EXTRA_MODULES).map(m => {
                  const isAssigned = assignedLegacyIds.includes(m.id);
                  return (
                    <div key={m.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:isAssigned?"#f0faf4":"#fff", border:`1px solid ${isAssigned?"#a8dfc0":"#e2e8f0"}`, borderRadius:8, padding:"12px 16px", marginBottom:8 }}>
                      <div><p style={{ margin:0, fontWeight:600, fontSize:13, color:"#1a2533" }}>{m.title}</p><p style={{ margin:0, fontSize:11, color:"#888" }}>{m.category} · {m.duration}</p></div>
                      {isAssigned
                        ? <button onClick={() => handleRemove(m.id)} style={{ background:"transparent", border:"1px solid #fcc", color:"#c0392b", borderRadius:6, padding:"5px 10px", fontSize:11, cursor:"pointer" }}>Remove</button>
                        : <button onClick={() => handleAssign(m.id)} style={{ background:"#555", color:"#fff", border:"none", borderRadius:6, padding:"5px 12px", fontSize:12, fontWeight:600, cursor:"pointer" }}>Assign</button>}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}
        {!loading && tab === "account" && currentUserRole === "sysadmin" && (
          <div>
            {resetResult ? (
              <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:10, padding:"20px 24px", maxWidth:480 }}>
                <p style={{ margin:"0 0 8px", fontWeight:700, fontSize:15, color:"#1a7a4a" }}>Password Reset Successfully</p>
                <p style={{ margin:"0 0 12px", fontSize:13, color:"#555" }}>{resetResult.email_sent ? "A notification email has been sent to the user with their temporary password." : "Email could not be sent. Share the temporary password below manually:"}</p>
                {!resetResult.email_sent && <div style={{ background:"#f4f6f8", borderRadius:8, padding:"12px 16px", marginBottom:12 }}><p style={{ margin:0, fontSize:13, color:"#555" }}>Temporary password: <code style={{ fontWeight:700, background:"#e2e8f0", padding:"2px 8px", borderRadius:4 }}>{resetResult.temp_password}</code></p></div>}
                <p style={{ margin:0, fontSize:13, color:"#666" }}>The user will be prompted to set their own password on next login.</p>
              </div>
            ) : (
              <div>
                <div style={{ background:"#f8f9fb", border:"1px solid #e2e8f0", borderRadius:10, padding:"20px 24px", maxWidth:420, marginBottom:24 }}>
                  <p style={{ margin:"0 0 6px", fontWeight:600, fontSize:14, color:"#1a2533" }}>Reset Password</p>
                  <p style={{ margin:"0 0 16px", fontSize:13, color:"#777" }}>A secure temporary password will be generated and emailed to {emp.email}. The user will be required to set their own password on their next login.</p>
                  <button onClick={handleResetPassword} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Generate & Send Reset</button>
                </div>
                <div style={{ background:"#fff8f8", border:"1px solid #fdd", borderRadius:10, padding:"20px 24px", maxWidth:420 }}>
                  <p style={{ margin:"0 0 6px", fontWeight:600, fontSize:14, color: emp.is_active ? "#c0392b" : "#1a7a4a" }}>
                    {emp.is_active ? "Deactivate Account" : "Reactivate Account"}
                  </p>
                  <p style={{ margin:"0 0 14px", fontSize:13, color:"#777" }}>
                    {emp.is_active
                      ? "Prevents the employee from logging in. Their progress is preserved and the account can be reactivated at any time."
                      : "This account is currently deactivated. Reactivating will allow the employee to log in again."}
                  </p>
                  <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
                    <div style={{ background:emp.is_active?"#f0faf4":"#fff5f5", border:`1px solid ${emp.is_active?"#a8dfc0":"#fcc"}`, borderRadius:6, padding:"6px 14px", fontSize:13, fontWeight:600, color:emp.is_active?"#1a7a4a":"#c0392b" }}>
                      Status: {emp.is_active ? "Active" : "Deactivated"}
                    </div>
                  </div>
                  {emp.is_active ? (
                    <button onClick={() =>
                      api.updateUser(emp.id, { is_active: false })
                        .then(() => { showMsg("Account deactivated. The employee can no longer log in."); emp.is_active = false; })
                        .catch(e => showMsg(e.message, "error"))
                    } style={{ background:"transparent", color:"#c0392b", border:"1px solid #c0392b", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                      Deactivate Account
                    </button>
                  ) : (
                    <button onClick={() =>
                      api.updateUser(emp.id, { is_active: true })
                        .then(() => { showMsg("Account reactivated. The employee can now log in again."); emp.is_active = true; })
                        .catch(e => showMsg(e.message, "error"))
                    } style={{ background:"#1a7a4a", color:"#fff", border:"none", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                      Reactivate Account
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── REPORTS TAB ──────────────────────────────────────────────────────────────
function ReportsTab() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.reportSummary().then(setSummary).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const handleCsv = async () => {
    setExporting("csv");
    try { await api.downloadCsv(); setMsg("CSV downloaded successfully."); }
    catch(e) { setMsg("Error: " + e.message); }
    finally { setExporting(""); setTimeout(()=>setMsg(""),4000); }
  };

  const handlePdf = async () => {
    setExporting("pdf");
    try { await api.openPdfReport(); }
    catch(e) { setMsg("Error: " + e.message); setTimeout(()=>setMsg(""),4000); }
    finally { setExporting(""); }
  };

  if (loading) return <p style={{color:"#aaa",textAlign:"center",padding:40}}>Loading report data...</p>;
  if (!summary) return <p style={{color:"#c0392b",textAlign:"center",padding:40}}>Could not load report.</p>;

  const pct = summary.total_employees ? Math.round((summary.completed/summary.total_employees)*100) : 0;

  // Group by department
  const deptMap = {};
  for (const emp of summary.employees) {
    if (!deptMap[emp.department]) deptMap[emp.department] = { total:0, complete:0, failures:0 };
    deptMap[emp.department].total++;
    if (emp.policies_done && emp.dept_training_done) deptMap[emp.department].complete++;
    deptMap[emp.department].failures += emp.quiz_failures || 0;
  }

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
        <div>
          <h3 style={{fontSize:18,color:"#1a2533",margin:"0 0 4px"}}>Onboarding Reports</h3>
          <p style={{fontSize:13,color:"#888",margin:0}}>Generated: {new Date(summary.generated_at).toLocaleString("en-GB")} · By: {summary.generated_by}</p>
        </div>
        <div style={{display:"flex",gap:10}}>
          {msg && <span style={{fontSize:13,color:"#1a7a4a",alignSelf:"center"}}>{msg}</span>}
          <button onClick={handleCsv} disabled={!!exporting} style={{background:exporting==="csv"?"#aaa":"#1a5276",color:"#fff",border:"none",borderRadius:6,padding:"9px 18px",fontSize:13,fontWeight:600,cursor:exporting?"not-allowed":"pointer"}}>
            {exporting==="csv"?"Exporting...":"Export CSV"}
          </button>
          <button onClick={handlePdf} disabled={!!exporting} style={{background:exporting==="pdf"?"#aaa":"#7d3c98",color:"#fff",border:"none",borderRadius:6,padding:"9px 18px",fontSize:13,fontWeight:600,cursor:exporting?"not-allowed":"pointer"}}>
            {exporting==="pdf"?"Opening...":"Print / PDF Report"}
          </button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:28}}>
        {[
          {label:"Total Employees",value:summary.total_employees,color:"#1a5276"},
          {label:"Fully Completed",value:summary.completed,color:"#1a7a4a"},
          {label:"Policies Done",value:summary.policies_done,color:"#2e86c1"},
          {label:"Completion Rate",value:`${pct}%`,color:"#7d3c98"},
        ].map(s=>(
          <div key={s.label} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,padding:"16px 20px"}}>
            <div style={{fontSize:24,fontWeight:700,color:s.color}}>{s.value}</div>
            <div style={{fontSize:12,color:"#888",marginTop:2}}>{s.label}</div>
          </div>
        ))}
      </div>

      <p style={{fontSize:12,fontWeight:700,color:"#888",letterSpacing:0.5,margin:"0 0 10px"}}>COMPLETION BY DEPARTMENT</p>
      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,overflow:"hidden",marginBottom:28}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:"#f8f9fa"}}>
            {["Department","Total","Completed","Pending","Quiz Failures","Progress"].map(h=><th key={h} style={{textAlign:"left",padding:"10px 16px",fontSize:11,color:"#888",fontWeight:700,letterSpacing:0.5}}>{h.toUpperCase()}</th>)}
          </tr></thead>
          <tbody>
            {Object.entries(deptMap).sort(([a],[b])=>a.localeCompare(b)).map(([dept,d])=>{
              const dp = d.total ? Math.round((d.complete/d.total)*100) : 0;
              return (
                <tr key={dept} style={{borderTop:"1px solid #f0f3f6"}}>
                  <td style={{padding:"11px 16px",fontWeight:600,fontSize:14,color:"#1a2533"}}>{dept}</td>
                  <td style={{padding:"11px 16px",fontSize:13}}>{d.total}</td>
                  <td style={{padding:"11px 16px",fontSize:13,color:"#1a7a4a",fontWeight:600}}>{d.complete}</td>
                  <td style={{padding:"11px 16px",fontSize:13,color:d.total-d.complete>0?"#c0392b":"#888"}}>{d.total-d.complete}</td>
                  <td style={{padding:"11px 16px",fontSize:13,color:d.failures>0?"#d68910":"#888"}}>{d.failures}</td>
                  <td style={{padding:"11px 16px",minWidth:160}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{flex:1,background:"#e8ecf0",borderRadius:4,height:6,overflow:"hidden"}}>
                        <div style={{width:`${dp}%`,height:"100%",background:dp===100?"#1a7a4a":"#1a5276",borderRadius:4,transition:"width 0.4s"}}/>
                      </div>
                      <span style={{fontSize:12,fontWeight:600,color:dp===100?"#1a7a4a":"#555",minWidth:32}}>{dp}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p style={{fontSize:12,fontWeight:700,color:"#888",letterSpacing:0.5,margin:"0 0 10px"}}>EMPLOYEE DETAIL</p>
      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:"#f8f9fa"}}>
            {["Name","Department","Status","Policies","Dept Training","Failures","Completed"].map(h=><th key={h} style={{textAlign:"left",padding:"10px 16px",fontSize:11,color:"#888",fontWeight:700,letterSpacing:0.5}}>{h.toUpperCase()}</th>)}
          </tr></thead>
          <tbody>
            {summary.employees.map(emp=>{
              const status = emp.policies_done && emp.dept_training_done ? "Complete" : emp.policies_done ? "Policies Done" : "In Progress";
              const sc = emp.policies_done && emp.dept_training_done ? "#1a7a4a" : emp.policies_done ? "#d68910" : "#c0392b";
              return (
                <tr key={emp.id} style={{borderTop:"1px solid #f0f3f6"}}>
                  <td style={{padding:"10px 16px"}}>
                    <p style={{margin:0,fontWeight:600,fontSize:13,color:"#1a2533"}}>{emp.name}</p>
                    <p style={{margin:0,fontSize:11,color:"#aaa"}}>{emp.email}</p>
                  </td>
                  <td style={{padding:"10px 16px"}}><Badge>{emp.department}</Badge></td>
                  <td style={{padding:"10px 16px",fontWeight:600,fontSize:13,color:sc}}>{status}</td>
                  <td style={{padding:"10px 16px",fontSize:13,color:emp.policies_done?"#1a7a4a":"#c0392b",fontWeight:600}}>{emp.policies_done?"✓":"✗"}</td>
                  <td style={{padding:"10px 16px",fontSize:13,color:emp.dept_training_done?"#1a7a4a":"#c0392b",fontWeight:600}}>{emp.dept_training_done?"✓":"✗"}</td>
                  <td style={{padding:"10px 16px",fontSize:13,color:emp.quiz_failures>2?"#c0392b":"#555"}}>{emp.quiz_failures}</td>
                  <td style={{padding:"10px 16px",fontSize:12,color:"#666"}}>{emp.completion_date ? new Date(emp.completion_date).toLocaleDateString("en-GB") : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── NOTIFICATIONS TAB ────────────────────────────────────────────────────────
function NotificationsTab() {
  const [settings, setSettings] = useState(null);
  const [preview, setPreview] = useState(null);
  const [notifLog, setNotifLog] = useState([]);
  const [form, setForm] = useState({ reminder_days: 7, enabled: true });
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [loadingPreview, setLoadingPreview] = useState(false);

  const showMsg = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),5000); };

  useEffect(() => {
    Promise.all([api.getNotifSettings(), api.notifLog()])
      .then(([s, log]) => { setSettings(s); setForm({ reminder_days: s.reminder_days, enabled: !!s.enabled }); setNotifLog(log); })
      .catch(()=>{});
  }, []);

  const loadPreview = async () => {
    setLoadingPreview(true);
    try { setPreview(await api.notifPreview()); }
    catch(e) { showMsg(e.message,"error"); }
    finally { setLoadingPreview(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try { await api.updateNotifSettings(form); showMsg("Settings saved."); setSettings({...settings,...form}); }
    catch(e) { showMsg(e.message,"error"); }
    finally { setSaving(false); }
  };

  const handleSendNow = async () => {
    setSending(true);
    try {
      const r = await api.sendRemindersNow();
      showMsg(r.message);
      const log = await api.notifLog();
      setNotifLog(log);
      setPreview(null);
    }
    catch(e) { showMsg(e.message,"error"); }
    finally { setSending(false); }
  };

  return (
    <div>
      <h3 style={{fontSize:18,color:"#1a2533",margin:"0 0 20px"}}>Email Reminder Notifications</h3>
      {msg.text && <div style={{background:msg.type==="error"?"#fff5f5":"#f0faf4",border:`1px solid ${msg.type==="error"?"#fcc":"#a8dfc0"}`,borderRadius:8,padding:"10px 14px",marginBottom:16,color:msg.type==="error"?"#c0392b":"#1a7a4a",fontSize:13,fontWeight:600}}>{msg.text}</div>}

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:24}}>
        <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:24}}>
          <p style={{fontSize:14,fontWeight:700,color:"#1a2533",margin:"0 0 16px"}}>Reminder Settings</p>
          <p style={{fontSize:13,color:"#666",margin:"0 0 16px",lineHeight:1.6}}>
            Employees who have not completed onboarding after the set number of days will receive an automatic email reminder. Reminders run daily and are not sent more than once per 24 hours per person.
          </p>
          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:13,fontWeight:600,color:"#555",marginBottom:6}}>Send reminder after how many days?</label>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <input type="number" min="1" max="365" value={form.reminder_days} onChange={e=>setForm({...form,reminder_days:parseInt(e.target.value)||7})}
                style={{width:80,padding:"9px 12px",border:"1.5px solid #dde3ea",borderRadius:8,fontSize:14,outline:"none",textAlign:"center"}}/>
              <span style={{fontSize:13,color:"#666"}}>days since the employee's account was created</span>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
            <button onClick={()=>setForm({...form,enabled:!form.enabled})} style={{
              width:44,height:24,borderRadius:12,border:"none",cursor:"pointer",position:"relative",
              background:form.enabled?"#1a7a4a":"#ccc",transition:"background 0.2s"
            }}>
              <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",position:"absolute",top:3,left:form.enabled?23:3,transition:"left 0.2s"}}/>
            </button>
            <span style={{fontSize:13,color:"#555"}}>Automatic reminders are <strong>{form.enabled?"enabled":"disabled"}</strong></span>
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={handleSave} disabled={saving} style={{background:saving?"#aaa":"#1a5276",color:"#fff",border:"none",borderRadius:6,padding:"9px 20px",fontSize:13,fontWeight:600,cursor:saving?"not-allowed":"pointer"}}>
              {saving?"Saving...":"Save Settings"}
            </button>
            <button onClick={loadPreview} disabled={loadingPreview} style={{background:"transparent",color:"#1a5276",border:"2px solid #1a5276",borderRadius:6,padding:"9px 20px",fontSize:13,fontWeight:600,cursor:"pointer"}}>
              {loadingPreview?"Loading...":"Preview Who Gets Reminder"}
            </button>
          </div>
        </div>

        <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:24}}>
          <p style={{fontSize:14,fontWeight:700,color:"#1a2533",margin:"0 0 10px"}}>Send Reminders Now</p>
          <p style={{fontSize:13,color:"#666",margin:"0 0 16px",lineHeight:1.6}}>
            Manually trigger reminder emails to all eligible employees right now, regardless of the daily schedule. Useful for ad-hoc follow-ups or testing.
          </p>
          {settings?.last_run && <p style={{fontSize:12,color:"#aaa",margin:"0 0 16px"}}>Last run: {new Date(settings.last_run).toLocaleString("en-GB")}</p>}
          <button onClick={handleSendNow} disabled={sending} style={{background:sending?"#aaa":"#d68910",color:"#fff",border:"none",borderRadius:6,padding:"9px 20px",fontSize:13,fontWeight:600,cursor:sending?"not-allowed":"pointer"}}>
            {sending?"Sending Reminders...":"Send Reminders Now"}
          </button>
        </div>
      </div>

      {preview && (
        <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:24,marginBottom:24}}>
          <p style={{fontSize:14,fontWeight:700,color:"#1a2533",margin:"0 0 12px"}}>
            Preview — {preview.eligible_count} employee{preview.eligible_count!==1?"s":""} eligible for reminder
            <span style={{fontSize:12,fontWeight:400,color:"#888",marginLeft:8}}>(joined more than {preview.reminder_days} days ago and not fully complete)</span>
          </p>
          {preview.eligible_count === 0
            ? <p style={{color:"#1a7a4a",fontSize:13}}>No employees are currently eligible for a reminder.</p>
            : <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {preview.employees.map(e=>(
                  <div key={e.id} style={{background:"#f8f9fb",border:"1px solid #e2e8f0",borderRadius:8,padding:"8px 14px"}}>
                    <p style={{margin:0,fontWeight:600,fontSize:13,color:"#1a2533"}}>{e.name}</p>
                    <p style={{margin:0,fontSize:11,color:"#888"}}>{e.department} · {e.daysElapsed} days · {e.policiesDone?"Policies ✓":"Policies ✗"} · {e.deptDone?"Dept ✓":"Dept ✗"}</p>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      <p style={{fontSize:12,fontWeight:700,color:"#888",letterSpacing:0.5,margin:"0 0 10px"}}>RECENT NOTIFICATION HISTORY</p>
      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,overflow:"hidden"}}>
        {notifLog.length === 0
          ? <p style={{textAlign:"center",color:"#aaa",padding:"32px 0",fontSize:13}}>No reminders have been sent yet.</p>
          : <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{background:"#f8f9fa"}}>
                {["Employee","Department","Sent At","Status"].map(h=><th key={h} style={{textAlign:"left",padding:"10px 16px",fontSize:11,color:"#888",fontWeight:700,letterSpacing:0.5}}>{h.toUpperCase()}</th>)}
              </tr></thead>
              <tbody>
                {notifLog.map(l=>(
                  <tr key={l.id} style={{borderTop:"1px solid #f0f3f6"}}>
                    <td style={{padding:"10px 16px"}}>
                      <p style={{margin:0,fontWeight:600,fontSize:13}}>{l.employee_name}</p>
                      <p style={{margin:0,fontSize:11,color:"#aaa"}}>{l.email}</p>
                    </td>
                    <td style={{padding:"10px 16px"}}><Badge>{l.department}</Badge></td>
                    <td style={{padding:"10px 16px",fontSize:12,color:"#666"}}>{new Date(l.sent_at).toLocaleString("en-GB")}</td>
                    <td style={{padding:"10px 16px"}}>
                      <span style={{fontSize:12,fontWeight:600,color:l.success?"#1a7a4a":"#c0392b"}}>{l.success?"Sent":"Failed"}</span>
                      {!l.success && l.error && <p style={{margin:0,fontSize:11,color:"#c0392b"}}>{l.error}</p>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>
    </div>
  );
}

// ─── BULK ASSIGN TAB ──────────────────────────────────────────────────────────
function BulkAssignTab() {
  const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
  const [selectedModule, setSelectedModule] = useState(Object.keys(EXTRA_MODULES)[0]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAssign = async () => {
    setLoading(true); setError(""); setResult(null);
    try { setResult(await api.assignDepartment(selectedDept, selectedModule)); }
    catch(e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const mod = EXTRA_MODULES[selectedModule];

  return (
    <div>
      <h3 style={{fontSize:18,color:"#1a2533",margin:"0 0 8px"}}>Bulk Assign Training</h3>
      <p style={{fontSize:13,color:"#666",margin:"0 0 24px",lineHeight:1.6}}>
        Assign a training module to all active employees in an entire department at once. Employees who already have the module assigned will be skipped automatically.
      </p>

      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,padding:28,maxWidth:640}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          <div>
            <label style={{display:"block",fontSize:13,fontWeight:600,color:"#555",marginBottom:6}}>Department</label>
            <select value={selectedDept} onChange={e=>{setSelectedDept(e.target.value);setResult(null);}} style={{width:"100%",padding:"11px 14px",border:"1.5px solid #dde3ea",borderRadius:8,fontSize:14,outline:"none",background:"#fff"}}>
              {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={{display:"block",fontSize:13,fontWeight:600,color:"#555",marginBottom:6}}>Training Module</label>
            <select value={selectedModule} onChange={e=>{setSelectedModule(e.target.value);setResult(null);}} style={{width:"100%",padding:"11px 14px",border:"1.5px solid #dde3ea",borderRadius:8,fontSize:14,outline:"none",background:"#fff"}}>
              {Object.values(EXTRA_MODULES).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </div>
        </div>

        {mod && (
          <div style={{background:"#f8f9fb",border:"1px solid #e2e8f0",borderRadius:8,padding:"14px 16px",marginBottom:20}}>
            <p style={{margin:"0 0 4px",fontWeight:600,fontSize:13,color:"#1a2533"}}>{mod.title}</p>
            <p style={{margin:0,fontSize:12,color:"#888"}}>{mod.category} · {mod.duration} · For: {mod.targetDepts}</p>
          </div>
        )}

        {error && <div style={{background:"#fff5f5",border:"1px solid #fcc",borderRadius:8,padding:"10px 14px",marginBottom:16,color:"#c0392b",fontSize:13}}>{error}</div>}

        {result && (
          <div style={{background:"#f0faf4",border:"1px solid #a8dfc0",borderRadius:8,padding:"14px 16px",marginBottom:16}}>
            <p style={{margin:"0 0 4px",fontWeight:700,fontSize:14,color:"#1a7a4a"}}>{result.message}</p>
            <p style={{margin:0,fontSize:12,color:"#666"}}>Assigned: {result.assigned} · Skipped (already had it): {result.skipped} · Total in dept: {result.total}</p>
          </div>
        )}

        <button onClick={handleAssign} disabled={loading} style={{background:loading?"#aaa":"#1a5276",color:"#fff",border:"none",borderRadius:6,padding:"11px 24px",fontSize:14,fontWeight:600,cursor:loading?"not-allowed":"pointer"}}>
          {loading ? "Assigning..." : `Assign to All ${selectedDept} Employees →`}
        </button>
      </div>

      <div style={{marginTop:32}}>
        <p style={{fontSize:12,fontWeight:700,color:"#888",letterSpacing:0.5,margin:"0 0 12px"}}>AVAILABLE MODULES TO ASSIGN</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
          {Object.values(EXTRA_MODULES).map(m=>(
            <div key={m.id} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,padding:"16px 18px",cursor:"pointer",transition:"border-color 0.15s",borderColor:selectedModule===m.id?"#1a5276":"#e2e8f0"}}
              onClick={()=>{setSelectedModule(m.id);setResult(null);}}>
              <Badge color={m.category==="Security"?"#c0392b":m.category==="Compliance"?"#7d3c98":m.category==="Health & Safety"?"#1a7a4a":"#d68910"}>{m.category}</Badge>
              <p style={{margin:"8px 0 4px",fontWeight:600,fontSize:13,color:"#1a2533"}}>{m.title}</p>
              <p style={{margin:0,fontSize:12,color:"#888"}}>{m.duration}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── AUDIT LOG TAB ────────────────────────────────────────────────────────────
function AuditLogTab({ currentUserRole }) {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [types, setTypes] = useState([]);
  const [filters, setFilters] = useState({ type:"", from:"", to:"" });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [l, s, t] = await Promise.all([
        api.getAuditLog(filters),
        api.getAuditStats(),
        api.getAuditTypes()
      ]);
      setLogs(l); setStats(s); setTypes(t);
    } catch {}
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { loadData(); }, [loadData]);

  const typeColors = {
    login:"#1a5276", module_pass:"#1a7a4a", final_pass:"#1a7a4a",
    quiz_fail:"#c0392b", password_reset:"#7d3c98", user_created:"#d68910",
    module_assigned:"#2e86c1", bulk_assign:"#2e86c1", reminder_sent:"#d68910",
    module_unassigned:"#888", settings_updated:"#555", certificate_sent:"#1a7a4a",
    notifications_triggered:"#d68910"
  };
  const typeBg = (type) => (typeColors[type] || "#888") + "18";
  const typeColor = (type) => typeColors[type] || "#888";

  const formatType = (t) => t.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div>
          <h3 style={{fontSize:18,color:"#1a2533",margin:"0 0 4px"}}>System Audit Log</h3>
          <p style={{fontSize:13,color:"#888",margin:0}}>
            {currentUserRole==="sysadmin" ? "Full system event log including account management events." : "Training and assignment events. Account management events are visible to System Admins only."}
          </p>
        </div>
        <button onClick={loadData} style={{background:"transparent",border:"2px solid #dde3ea",borderRadius:6,padding:"8px 16px",fontSize:13,cursor:"pointer",color:"#555"}}>Refresh</button>
      </div>

      {stats && (
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
          {[
            {label:"Total Events",value:stats.total_events,color:"#1a5276"},
            {label:"Events Today",value:stats.events_today,color:"#2e86c1"},
            {label:"Logins Today",value:stats.logins_today,color:"#1a7a4a"},
            {label:"Quiz Failures Today",value:stats.quiz_failures_today,color:"#c0392b"},
          ].map(s=>(
            <div key={s.label} style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,padding:"14px 18px"}}>
              <div style={{fontSize:22,fontWeight:700,color:s.color}}>{s.value}</div>
              <div style={{fontSize:12,color:"#888",marginTop:2}}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,marginBottom:20,padding:"14px 20px",display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
        <div>
          <label style={{display:"block",fontSize:11,fontWeight:700,color:"#888",letterSpacing:0.5,marginBottom:4}}>EVENT TYPE</label>
          <select value={filters.type} onChange={e=>setFilters({...filters,type:e.target.value})} style={{padding:"7px 12px",border:"1.5px solid #dde3ea",borderRadius:6,fontSize:13,outline:"none",background:"#fff",minWidth:180}}>
            <option value="">All Events</option>
            {types.map(t=><option key={t} value={t}>{formatType(t)}</option>)}
          </select>
        </div>
        <div>
          <label style={{display:"block",fontSize:11,fontWeight:700,color:"#888",letterSpacing:0.5,marginBottom:4}}>FROM DATE</label>
          <input type="date" value={filters.from} onChange={e=>setFilters({...filters,from:e.target.value})} style={{padding:"7px 12px",border:"1.5px solid #dde3ea",borderRadius:6,fontSize:13,outline:"none"}}/>
        </div>
        <div>
          <label style={{display:"block",fontSize:11,fontWeight:700,color:"#888",letterSpacing:0.5,marginBottom:4}}>TO DATE</label>
          <input type="date" value={filters.to} onChange={e=>setFilters({...filters,to:e.target.value})} style={{padding:"7px 12px",border:"1.5px solid #dde3ea",borderRadius:6,fontSize:13,outline:"none"}}/>
        </div>
        <button onClick={()=>setFilters({type:"",from:"",to:""})} style={{background:"transparent",border:"1.5px solid #dde3ea",borderRadius:6,padding:"7px 14px",fontSize:13,cursor:"pointer",color:"#555"}}>Clear</button>
      </div>

      <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,overflow:"hidden"}}>
        {loading ? <p style={{textAlign:"center",color:"#aaa",padding:"32px 0"}}>Loading audit log...</p>
        : logs.length === 0 ? <p style={{textAlign:"center",color:"#aaa",padding:"32px 0"}}>No events found for the selected filters.</p>
        : (
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{background:"#f8f9fa"}}>
              {["Timestamp","Event","Actor","Detail"].map(h=><th key={h} style={{textAlign:"left",padding:"10px 16px",fontSize:11,color:"#888",fontWeight:700,letterSpacing:0.5}}>{h.toUpperCase()}</th>)}
            </tr></thead>
            <tbody>
              {logs.map(log=>(
                <tr key={log.id} style={{borderTop:"1px solid #f0f3f6"}}>
                  <td style={{padding:"10px 16px",fontSize:11,color:"#888",whiteSpace:"nowrap"}}>{new Date(log.created_at).toLocaleString("en-GB")}</td>
                  <td style={{padding:"10px 16px"}}>
                    <span style={{background:typeBg(log.type),color:typeColor(log.type),borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>{formatType(log.type)}</span>
                  </td>
                  <td style={{padding:"10px 16px"}}>
                    <p style={{margin:0,fontSize:13,fontWeight:600,color:"#1a2533"}}>{log.actor_name}</p>
                    <p style={{margin:0,fontSize:11,color:"#aaa"}}>{log.actor_email}</p>
                  </td>
                  <td style={{padding:"10px 16px",fontSize:13,color:"#555",maxWidth:400}}>{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── CMS: VIDEO PLAYER (anti-skip) ───────────────────────────────────────────
function VideoPlayer({ course, onComplete }) {
  const [watchedPct, setWatchedPct] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [startTime] = useState(Date.now());
  const [playerReady, setPlayerReady] = useState(false);
  const [duration, setDuration] = useState(0);
  const maxWatchedRef = useRef(0);   // highest % reached — prevents rewind resetting progress
  const ytPlayerRef = useRef(null);  // YouTube player object
  const ytIntervalRef = useRef(null);
  const vimeoIframeRef = useRef(null);
  const mp4Ref = useRef(null);
  const dbSyncRef = useRef(null);
  const minPct = course.min_watch_percent || 90;
  const isYoutube = course.video_type === "youtube";
  const isVimeo = course.video_type === "vimeo";
  const isMp4 = course.video_type === "mp4";

  // ── Helpers ───────────────────────────────────────────────────────────────
  const updateProgress = useCallback((pct) => {
    const clamped = Math.min(100, Math.max(0, Math.round(pct)));
    // Only ever move progress forward — rewind shouldn't reduce it
    if (clamped > maxWatchedRef.current) {
      maxWatchedRef.current = clamped;
      setWatchedPct(clamped);
      if (clamped >= minPct) setUnlocked(true);
    }
  }, [minPct]);

  // DB sync every 15s
  useEffect(() => {
    dbSyncRef.current = setInterval(() => {
      const secs = Math.round((Date.now() - startTime) / 1000);
      api.trackTime(course.id, secs, maxWatchedRef.current, maxWatchedRef.current >= minPct).catch(()=>{});
    }, 15000);
    return () => clearInterval(dbSyncRef.current);
  }, [course.id, startTime, minPct]);

  // ── YouTube IFrame API ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isYoutube) return;

    const videoId = (() => {
      const url = course.video_url;
      return url.match(/(?:v=|youtu\.be\/|embed\/)([^&?\s/]+)/)?.[1] || url;
    })();

    const initPlayer = () => {
      ytPlayerRef.current = new window.YT.Player("yt-player-container", {
        videoId,
        playerVars: { rel: 0, modestbranding: 1, disablekb: 0 },
        events: {
          onReady: () => setPlayerReady(true),
          onStateChange: (e) => {
            // 1 = playing, 2 = paused, 0 = ended
            if (e.data === window.YT.PlayerState.PLAYING) {
              const d = ytPlayerRef.current.getDuration();
              if (d) setDuration(d);
              // Poll progress every second while playing
              ytIntervalRef.current = setInterval(() => {
                const player = ytPlayerRef.current;
                if (!player) return;
                const dur = player.getDuration();
                const cur = player.getCurrentTime();
                if (dur > 0) updateProgress((cur / dur) * 100);
              }, 1000);
            } else {
              clearInterval(ytIntervalRef.current);
              // On end, force to 100%
              if (e.data === window.YT.PlayerState.ENDED) updateProgress(100);
            }
          }
        }
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      // Load the IFrame API script once
      if (!document.getElementById("yt-api-script")) {
        const tag = document.createElement("script");
        tag.id = "yt-api-script";
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      clearInterval(ytIntervalRef.current);
      if (ytPlayerRef.current?.destroy) ytPlayerRef.current.destroy();
      window.onYouTubeIframeAPIReady = null;
    };
  }, [isYoutube, course.video_url, updateProgress]);

  // ── Vimeo postMessage API ─────────────────────────────────────────────────
  useEffect(() => {
    if (!isVimeo) return;

    const handleMessage = (e) => {
      if (!e.data) return;
      let data;
      try { data = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }

      if (data.event === "ready") {
        setPlayerReady(true);
        // Subscribe to timeupdate events
        vimeoIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ method: "addEventListener", value: "timeupdate" }), "*"
        );
        vimeoIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ method: "getDuration" }), "*"
        );
      }
      if (data.event === "timeupdate" && data.data) {
        const { duration: dur, percent } = data.data;
        if (dur) setDuration(dur);
        if (percent !== undefined) updateProgress(percent * 100);
      }
      if (data.event === "finish") updateProgress(100);
      if (data.method === "getDuration" && data.value) setDuration(data.value);
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isVimeo, updateProgress]);

  // ── MP4 HTML5 events ──────────────────────────────────────────────────────
  const handleMp4TimeUpdate = useCallback(() => {
    const vid = mp4Ref.current;
    if (!vid || !vid.duration) return;
    updateProgress((vid.currentTime / vid.duration) * 100);
  }, [updateProgress]);

  const handleMp4Seeking = useCallback(() => {
    const vid = mp4Ref.current;
    if (!vid || !vid.duration) return;
    // Block seeking ahead of what's been watched
    const maxAllowedTime = (maxWatchedRef.current / 100) * vid.duration;
    if (vid.currentTime > maxAllowedTime + 2) {
      vid.currentTime = maxAllowedTime;
    }
  }, []);

  const handleMp4Ended = useCallback(() => updateProgress(100), [updateProgress]);
  const handleMp4Loaded = useCallback(() => {
    if (mp4Ref.current?.duration) setDuration(mp4Ref.current.duration);
    setPlayerReady(true);
  }, []);

  // ── Embed URL builders ────────────────────────────────────────────────────
  const getVimeoUrl = () => {
    const url = course.video_url;
    const id = url.match(/vimeo\.com\/(\d+)/)?.[1] || url;
    return `https://player.vimeo.com/video/${id}?api=1&player_id=vimeo-player`;
  };

  const formatTime = (secs) => {
    if (!secs) return "";
    const m = Math.floor(secs / 60);
    const s = Math.round(secs % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const durationDisplay = duration ? ` · ${formatTime(duration)} total` : "";

  return (
    <div>
      {/* Player */}
      <div style={{ background:"#000", borderRadius:10, overflow:"hidden", position:"relative", marginBottom:16 }}>

        {isYoutube && (
          <div style={{ position:"relative", paddingBottom:"56.25%", height:0 }}>
            <div id="yt-player-container" style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%" }}/>
          </div>
        )}

        {isVimeo && (
          <div style={{ position:"relative", paddingBottom:"56.25%", height:0 }}>
            <iframe
              ref={vimeoIframeRef}
              id="vimeo-player"
              src={getVimeoUrl()}
              style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", border:"none" }}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        {isMp4 && (
          <video
            ref={mp4Ref}
            controls
            controlsList="nodownload"
            style={{ width:"100%", maxHeight:480, display:"block" }}
            onTimeUpdate={handleMp4TimeUpdate}
            onSeeking={handleMp4Seeking}
            onEnded={handleMp4Ended}
            onLoadedMetadata={handleMp4Loaded}
          >
            <source src={course.video_url} type="video/mp4"/>
            Your browser does not support HTML5 video.
          </video>
        )}

        {/* Overlay badge */}
        {watchedPct < minPct && watchedPct > 0 && (
          <div style={{ position:"absolute", top:10, right:10, background:"rgba(26,37,51,0.85)", padding:"6px 12px", borderRadius:6, fontSize:12, color:"#fff", pointerEvents:"none" }}>
            {minPct - watchedPct}% more to unlock quiz
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, padding:"16px 20px", marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
          <span style={{ fontSize:13, fontWeight:600, color:"#1a2533" }}>Watch Progress{durationDisplay}</span>
          <span style={{ fontSize:13, fontWeight:700, color: watchedPct >= minPct ? "#1a7a4a" : "#1a5276" }}>
            {watchedPct}% {watchedPct >= minPct ? "✓" : `/ ${minPct}% required`}
          </span>
        </div>
        <div style={{ background:"#e8ecf0", borderRadius:6, height:10, overflow:"hidden" }}>
          <div style={{ width:`${watchedPct}%`, height:"100%", background: watchedPct >= minPct ? "#1a7a4a" : "#1a5276", borderRadius:6, transition:"width 0.8s ease" }}/>
        </div>
        <p style={{ fontSize:12, color:"#888", marginTop:8, marginBottom:0 }}>
          {unlocked
            ? "You have watched enough of this video. Click the button below to take the quiz."
            : watchedPct === 0
              ? "Start watching the video above. Your progress is tracked automatically."
              : `Keep watching — you need ${minPct - watchedPct}% more to unlock the quiz. You cannot skip ahead.`}
        </p>
      </div>

      {unlocked ? (
        <button onClick={onComplete} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"12px 28px", fontSize:14, fontWeight:600, cursor:"pointer" }}>
          Continue to Quiz →
        </button>
      ) : (
        <button disabled style={{ background:"#ccc", color:"#fff", border:"none", borderRadius:6, padding:"12px 28px", fontSize:14, fontWeight:600, cursor:"not-allowed" }}>
          Quiz locked — keep watching ({minPct - watchedPct}% remaining)
        </button>
      )}
    </div>
  );
}

// ─── CMS: EMPLOYEE COURSE VIEWER ──────────────────────────────────────────────
function CMSCourseViewer({ course, onBack }) {
  const [phase, setPhase] = useState(course.content_type === "video" ? "video" : "content"); // video|content|quiz|done
  const [quizPassed, setQuizPassed] = useState(course.mini_quiz_passed || false);
  const [startTime] = useState(Date.now());

  const handleContentRead = () => {
    const secs = Math.round((Date.now() - startTime) / 1000);
    api.trackTime(course.id, secs, null, null).catch(()=>{});
    setPhase("quiz");
  };

  const handleVideoComplete = () => setPhase("quiz");

  const handleQuizComplete = (passed) => {
    if (passed) {
      const secs = Math.round((Date.now() - startTime) / 1000);
      api.trackTime(course.id, secs, course.content_type === "video" ? 100 : null, course.content_type === "video" ? true : null).catch(()=>{});
      api.saveProgress({ section:"cms", module_id:course.id, status:"passed", score:course.questions?.length, total_questions:course.questions?.length }).catch(()=>{});
      setQuizPassed(true);
      setPhase("done");
    } else {
      setPhase(course.content_type === "video" ? "quiz" : "content");
    }
  };

  return (
    <div style={{ maxWidth:800, margin:"0 auto" }}>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0, marginBottom:20 }}>← Back to Courses</button>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
        <h2 style={{ fontSize:22, color:"#1a2533", margin:0 }}>{course.title}</h2>
        <Badge color={course.content_type==="video"?"#c0392b":"#1a5276"}>{course.content_type==="video"?"Video":"Text"}</Badge>
        {course.category && <Badge color="#7d3c98">{course.category}</Badge>}
      </div>
      <div style={{ display:"flex", gap:16, marginBottom:24, fontSize:13, color:"#888" }}>
        <span>Estimated: {course.estimated_duration_mins} min</span>
        {quizPassed && <span style={{ color:"#1a7a4a", fontWeight:600 }}>✓ Completed</span>}
      </div>

      {phase === "video" && <VideoPlayer course={course} onComplete={handleVideoComplete}/>}

      {phase === "content" && (
        <div>
          <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:32, marginBottom:20, lineHeight:1.9, color:"#3d4a5c", fontSize:14 }}>
            {(course.content||"").split("\n\n").map((para,i) => (
              <div key={i} style={{ marginBottom:16 }}>
                {para.startsWith("**") ? <p style={{ margin:0 }}><strong style={{ color:"#1a2533" }}>{para.slice(2,para.indexOf("**",2))}</strong>{para.slice(para.indexOf("**",2)+2)}</p> : <p style={{ margin:0 }}>{para}</p>}
              </div>
            ))}
          </div>
          {!quizPassed && course.questions?.length > 0 && (
            <button onClick={handleContentRead} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:"pointer" }}>
              I've read this — Take Quiz →
            </button>
          )}
          {quizPassed && <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:8, padding:"12px 18px", color:"#1a7a4a", fontWeight:600 }}>✓ You have already passed the quiz for this course.</div>}
        </div>
      )}

      {phase === "quiz" && (
        course.questions?.length > 0 ? (
          <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:32 }}>
            <MainQuiz questions={course.questions.map(q=>({q:q.question,options:q.options,answer:q.correct_index}))} title={course.title} section="cms" onComplete={handleQuizComplete}/>
          </div>
        ) : (
          <div style={{ background:"#fff8e1", border:"1px solid #f0c040", borderRadius:12, padding:28, textAlign:"center" }}>
            <p style={{ fontSize:15, color:"#7d4e0f", margin:"0 0 16px" }}>This course has no quiz questions set up yet.</p>
            <p style={{ fontSize:13, color:"#888", margin:"0 0 20px" }}>Please ask your HR team to add quiz questions to this course.</p>
            <button onClick={() => handleQuizComplete(true)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:"pointer" }}>
              Mark as Complete →
            </button>
          </div>
        )
      )}

      {phase === "done" && (
        <div style={{ background:"linear-gradient(135deg,#1a7a4a,#27ae60)", borderRadius:12, padding:32, color:"#fff", textAlign:"center" }}>
          <h3 style={{ fontSize:20, margin:"0 0 8px" }}>Course Complete!</h3>
          <p style={{ opacity:0.9, margin:"0 0 20px", fontSize:14 }}>You have successfully completed "{course.title}". Your progress has been recorded.</p>
          <button onClick={onBack} style={{ background:"#fff", color:"#1a7a4a", border:"none", borderRadius:6, padding:"12px 28px", fontSize:14, fontWeight:700, cursor:"pointer" }}>Back to Courses</button>
        </div>
      )}
    </div>
  );
}

// ─── CMS: EMPLOYEE COURSES LIST ───────────────────────────────────────────────
function MyCourses({ onBack }) {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(null); // id of course being loaded
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.getMyCourses().then(setCourses).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  // Always fetch full course (with questions) before opening viewer
  const handleOpen = async (course) => {
    setOpening(course.id);
    try {
      const full = await api.getCourse(course.id);
      // Merge progress fields from the list into the full object
      setSelected({ ...full, mini_quiz_passed: course.mini_quiz_passed, time_spent_seconds: course.time_spent_seconds, video_progress_pct: course.video_progress_pct });
    } catch(e) {
      // Fallback: open with what we have
      setSelected(course);
    } finally {
      setOpening(null);
    }
  };

  if (selected) return <CMSCourseViewer course={selected} onBack={() => { setSelected(null); api.getMyCourses().then(setCourses); }}/>;

  const categories = ["All", ...new Set(courses.map(c=>c.category))];
  const filtered = filter==="All" ? courses : courses.filter(c=>c.category===filter);
  const done = courses.filter(c=>c.mini_quiz_passed).length;

  return (
    <div>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0, marginBottom:20 }}>← Back to Dashboard</button>
      <div style={{ marginBottom:24 }}>
        <h2 style={{ fontSize:22, color:"#1a2533", margin:"0 0 4px" }}>Additional Courses</h2>
        <p style={{ color:"#777", fontSize:14, margin:0 }}>Courses assigned to you by HR. Complete each one and pass the quiz.</p>
      </div>

      {loading ? <p style={{ color:"#aaa", textAlign:"center", padding:40 }}>Loading courses...</p> : (
        <>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
            {[{label:"Total Courses",value:courses.length,color:"#1a5276"},{label:"Completed",value:done,color:"#1a7a4a"},{label:"Remaining",value:courses.length-done,color:"#d68910"}].map(s=>(
              <div key={s.label} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, padding:"14px 18px" }}>
                <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:12, color:"#888", marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display:"flex", gap:8, marginBottom:20, flexWrap:"wrap" }}>
            {categories.map(c=><button key={c} onClick={()=>setFilter(c)} style={{ padding:"5px 14px", borderRadius:20, border:`1px solid ${filter===c?"#1a5276":"#dde3ea"}`, background:filter===c?"#1a5276":"transparent", color:filter===c?"#fff":"#555", fontSize:12, cursor:"pointer", fontWeight:filter===c?600:400 }}>{c}</button>)}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:16 }}>
            {filtered.map(course=>(
              <div key={course.id} style={{ background:"#fff", border:`1px solid ${course.mini_quiz_passed?"#1a7a4a44":"#e2e8f0"}`, borderRadius:12, padding:22, position:"relative", overflow:"hidden" }}>
                {course.mini_quiz_passed && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#1a7a4a" }}/>}
                <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap" }}>
                  <Badge color={course.content_type==="video"?"#c0392b":"#1a5276"}>{course.content_type==="video"?"Video":"Text"}</Badge>
                  <Badge color="#7d3c98">{course.category}</Badge>
                </div>
                <h3 style={{ fontSize:16, color:"#1a2533", margin:"0 0 6px" }}>{course.title}</h3>
                {course.description && <p style={{ fontSize:13, color:"#888", margin:"0 0 10px", lineHeight:1.5 }}>{course.description}</p>}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:16 }}>
                  <div>
                    <span style={{ fontSize:12, color:"#888" }}>{course.estimated_duration_mins} min</span>
                    {course.time_spent_seconds > 0 && <span style={{ fontSize:12, color:"#aaa", marginLeft:8 }}>· {Math.round(course.time_spent_seconds/60)}m spent</span>}
                  </div>
                  {course.mini_quiz_passed
                    ? <span style={{ color:"#1a7a4a", fontWeight:700, fontSize:13 }}>✓ Completed</span>
                    : <button onClick={()=>handleOpen(course)} disabled={!!opening} style={{ background:opening===course.id?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"8px 16px", fontSize:13, fontWeight:600, cursor:opening===course.id?"not-allowed":"pointer" }}>
                        {opening===course.id ? "Loading..." : "Start →"}
                      </button>}
                </div>
                {course.content_type==="video" && course.video_progress_pct > 0 && !course.mini_quiz_passed && (
                  <div style={{ marginTop:10 }}>
                    <div style={{ background:"#e8ecf0", borderRadius:4, height:4, overflow:"hidden" }}>
                      <div style={{ width:`${course.video_progress_pct}%`, height:"100%", background:"#1a5276", borderRadius:4 }}/>
                    </div>
                    <p style={{ fontSize:11, color:"#aaa", margin:"3px 0 0" }}>{course.video_progress_pct}% watched</p>
                  </div>
                )}
              </div>
            ))}
            {filtered.length===0 && <div style={{ gridColumn:"1/-1", textAlign:"center", padding:"40px 0", color:"#aaa" }}>No courses in this category.</div>}
          </div>
        </>
      )}
    </div>
  );
}

// ─── CMS: DASHBOARD WIDGET (employee home) ────────────────────────────────────
function CMSCoursesWidget({ onOpen }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyCourses().then(setCourses).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  if (loading) return null;
  if (courses.length === 0) return null;

  const done = courses.filter(c => c.mini_quiz_passed).length;
  const hasNew = courses.some(c => !c.mini_quiz_passed);

  return (
    <div style={{ background:"#fff", border:`1px solid ${hasNew?"#d6891066":"#e2e8f0"}`, borderRadius:12, padding:24, position:"relative", overflow:"hidden" }}>
      {hasNew && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#d68910" }}/>}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
            <h3 style={{ fontSize:17, color:"#1a2533", margin:0 }}>Additional Training Courses</h3>
            {hasNew && <span style={{ background:"#d68910", color:"#fff", fontSize:10, fontWeight:700, borderRadius:10, padding:"2px 8px" }}>ACTION REQUIRED</span>}
          </div>
          <p style={{ color:"#666", fontSize:13, margin:"0 0 14px", lineHeight:1.5 }}>
            {done}/{courses.length} course{courses.length !== 1 ? "s" : ""} completed. These courses have been assigned by your HR team.
          </p>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
            {courses.slice(0,3).map(c => (
              <div key={c.id} style={{ background:c.mini_quiz_passed?"#f0faf4":"#f4f6f8", border:`1px solid ${c.mini_quiz_passed?"#a8dfc0":"#dde3ea"}`, borderRadius:8, padding:"6px 12px", fontSize:12 }}>
                <span style={{ color:c.mini_quiz_passed?"#1a7a4a":"#1a2533", fontWeight:600 }}>
                  {c.mini_quiz_passed ? "✓ " : ""}{c.title}
                </span>
                <span style={{ color:"#aaa", marginLeft:6 }}>{c.estimated_duration_mins}m</span>
              </div>
            ))}
            {courses.length > 3 && <div style={{ background:"#f4f6f8", border:"1px solid #dde3ea", borderRadius:8, padding:"6px 12px", fontSize:12, color:"#888" }}>+{courses.length-3} more</div>}
          </div>
        </div>
        <div style={{ marginLeft:16, flexShrink:0 }}>
          <div style={{ textAlign:"right", marginBottom:8 }}>
            <span style={{ fontSize:20, fontWeight:700, color: done===courses.length?"#1a7a4a":"#1a5276" }}>{Math.round((done/courses.length)*100)}%</span>
            <p style={{ margin:0, fontSize:11, color:"#888" }}>complete</p>
          </div>
        </div>
      </div>
      <button onClick={onOpen} style={{ background: hasNew?"#d68910":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
        {done === courses.length ? "Review Courses" : "Continue Training →"}
      </button>
    </div>
  );
}

// ─── CMS: COURSE MANAGEMENT TAB (admin) ───────────────────────────────────────
function CourseManagementTab({ currentUserRole }) {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(null); // null = list, 'new' = create, {id} = edit
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [analytics, setAnalytics] = useState(null);
  const [view, setView] = useState("courses"); // courses | analytics

  const loadCourses = () => { api.getCourses().then(setCourses).catch(()=>{}).finally(()=>setLoading(false)); };
  useEffect(() => { loadCourses(); }, []);

  const loadAnalytics = () => {
    api.getCmsAnalytics().then(setAnalytics).catch(()=>{});
  };

  const isSysAdmin = currentUserRole === "sysadmin";
  const CATEGORIES = ["General","Security","Compliance","Health & Safety","Professional Development","Technical","Leadership"];
  const depts = ["All", ...["HR","IT","Accounts","Risk & Compliance","Credit","Investment","Marketing","Operations"]];

  const filtered = filter==="All" ? courses : courses.filter(c=>c.department===filter||c.department==="All");

  if (selected === "new" || (selected && selected.id)) {
    return <CourseEditor course={selected === "new" ? null : selected} onSave={()=>{setSelected(null);loadCourses();}} onBack={()=>setSelected(null)} categories={CATEGORIES} departments={depts} isSysAdmin={isSysAdmin}/>;
  }

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h3 style={{ fontSize:18, color:"#1a2533", margin:"0 0 4px" }}>Course Management</h3>
          <p style={{ fontSize:13, color:"#888", margin:0 }}>Create and manage training courses with text content or video. Set duration targets for appraisal tracking.</p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={()=>{setView(view==="courses"?"analytics":"courses");if(view==="courses")loadAnalytics();}} style={{ background:"transparent", border:"2px solid #1a5276", color:"#1a5276", borderRadius:6, padding:"9px 16px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
            {view==="courses"?"View Analytics":"View Courses"}
          </button>
          <button onClick={()=>setSelected("new")} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"9px 18px", fontSize:13, fontWeight:600, cursor:"pointer" }}>+ New Course</button>
        </div>
      </div>

      {view === "analytics" && analytics && (
        <div>
          <p style={{ fontSize:12, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 12px" }}>COURSE COMPLETION ANALYTICS</p>
          {analytics.map(c=>(
            <div key={c.course_id} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, padding:20, marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                <div>
                  <p style={{ margin:"0 0 4px", fontWeight:700, fontSize:15, color:"#1a2533" }}>{c.title}</p>
                  <div style={{ display:"flex", gap:8 }}><Badge>{c.department}</Badge><Badge color="#7d3c98">{c.category}</Badge><Badge color={c.content_type==="video"?"#c0392b":"#1a5276"}>{c.content_type}</Badge></div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <p style={{ margin:0, fontSize:20, fontWeight:700, color: c.completion_rate===100?"#1a7a4a":"#1a5276" }}>{c.completion_rate}%</p>
                  <p style={{ margin:0, fontSize:12, color:"#888" }}>{c.completed}/{c.total_assigned} complete</p>
                  <p style={{ margin:0, fontSize:12, color:"#888" }}>Avg time: {c.avg_time_spent} (est. {c.estimated_duration_mins}m)</p>
                </div>
              </div>
              <div style={{ overflow:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                  <thead><tr style={{ background:"#f8f9fa" }}>
                    {["Employee","Dept","Time Spent","Est. Duration","On Time","Quiz","Completed"].map(h=><th key={h} style={{ textAlign:"left", padding:"8px 12px", color:"#888", fontWeight:700 }}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {c.user_stats.map(u=>(
                      <tr key={u.user_id} style={{ borderTop:"1px solid #f0f3f6" }}>
                        <td style={{ padding:"8px 12px", fontWeight:600 }}>{u.name}</td>
                        <td style={{ padding:"8px 12px" }}><Badge>{u.department}</Badge></td>
                        <td style={{ padding:"8px 12px", color: u.on_time?"#1a7a4a":"#c0392b", fontWeight:600 }}>{u.time_display}</td>
                        <td style={{ padding:"8px 12px", color:"#888" }}>{c.estimated_duration_mins}m</td>
                        <td style={{ padding:"8px 12px" }}><span style={{ color:u.on_time?"#1a7a4a":"#c0392b", fontWeight:600 }}>{u.on_time?"✓":"✗"}</span></td>
                        <td style={{ padding:"8px 12px" }}><span style={{ color:u.quiz_passed?"#1a7a4a":"#c0392b", fontWeight:600 }}>{u.quiz_passed?"✓ Passed":"✗ Pending"}</span></td>
                        <td style={{ padding:"8px 12px", color:"#888" }}>{u.completed_at ? new Date(u.completed_at).toLocaleDateString("en-GB") : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "courses" && (
        <>
          <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
            {depts.map(d=><button key={d} onClick={()=>setFilter(d)} style={{ padding:"4px 12px", borderRadius:20, border:`1px solid ${filter===d?"#1a5276":"#dde3ea"}`, background:filter===d?"#1a5276":"transparent", color:filter===d?"#fff":"#555", fontSize:12, cursor:"pointer" }}>{d}</button>)}
          </div>
          {loading ? <p style={{ color:"#aaa", textAlign:"center", padding:32 }}>Loading...</p> : (
            <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, overflow:"hidden" }}>
              {filtered.length === 0 ? <p style={{ textAlign:"center", color:"#aaa", padding:"32px 0" }}>No courses yet. Click "+ New Course" to create one.</p> : (
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead><tr style={{ background:"#f8f9fa" }}>
                    {["Title","Dept","Type","Category","Duration","Questions","Status",""].map(h=><th key={h} style={{ textAlign:"left", padding:"10px 16px", fontSize:11, color:"#888", fontWeight:700, letterSpacing:0.5 }}>{h.toUpperCase()}</th>)}
                  </tr></thead>
                  <tbody>
                    {filtered.map(c=>(
                      <tr key={c.id} style={{ borderTop:"1px solid #f0f3f6" }}>
                        <td style={{ padding:"12px 16px" }}>
                          <p style={{ margin:0, fontWeight:600, fontSize:14, color:"#1a2533" }}>{c.title}</p>
                          {c.description && <p style={{ margin:0, fontSize:11, color:"#aaa" }}>{c.description.slice(0,60)}{c.description.length>60?"...":""}</p>}
                        </td>
                        <td style={{ padding:"12px 16px" }}><Badge>{c.department}</Badge></td>
                        <td style={{ padding:"12px 16px" }}><Badge color={c.content_type==="video"?"#c0392b":"#1a5276"}>{c.content_type}</Badge></td>
                        <td style={{ padding:"12px 16px", fontSize:13 }}>{c.category}</td>
                        <td style={{ padding:"12px 16px", fontSize:13 }}>{c.estimated_duration_mins} min</td>
                        <td style={{ padding:"12px 16px", fontSize:13, fontWeight:600, color: c.question_count>0?"#1a2533":"#c0392b" }}>{c.question_count} {c.question_count===0?"⚠":""}
                        </td>
                        <td style={{ padding:"12px 16px" }}><span style={{ fontSize:12, fontWeight:600, color:c.is_active?"#1a7a4a":"#aaa" }}>{c.is_active?"Active":"Inactive"}</span></td>
                        <td style={{ padding:"12px 16px" }}>
                          <button onClick={()=>setSelected(c)} style={{ background:"transparent", border:"1px solid #1a5276", color:"#1a5276", borderRadius:6, padding:"5px 12px", fontSize:12, cursor:"pointer" }}>Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── CMS: COURSE EDITOR (create + edit) ───────────────────────────────────────
// ─── AI QUESTION GENERATOR ────────────────────────────────────────────────────
function AIQuestionGenerator({ courseId, courseTitle, onQuestionsAdded, isPreSave, pendingCount, onPendingQuestions }) {
  const [mode, setMode] = useState("pdf"); // pdf | transcript
  const [file, setFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [generatedQs, setGeneratedQs] = useState(null); // null = not yet, [] = generated
  const [editedQs, setEditedQs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const showMsg = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),8000); };

  const handleGenerate = async () => {
    setGenerating(true); setMsg({text:"",type:""}); setGeneratedQs(null);
    try {
      let result;
      if (mode === "pdf") {
        if (!file) { showMsg("Please upload a PDF file.","error"); setGenerating(false); return; }
        result = await api.generateFromPdf(file, courseId, count);
      } else {
        if (!transcript.trim() || transcript.trim().length < 50) { showMsg("Please paste at least 50 characters of transcript.","error"); setGenerating(false); return; }
        result = await api.generateFromText(transcript, courseId, count);
      }
      setGeneratedQs(result.questions);
      setEditedQs(result.questions.map(q => ({ ...q, _selected: true })));
      showMsg(`${result.questions.length} questions generated from ${result.source === "pdf" ? `"${result.filename}"` : "transcript"}. Review and edit below, then click Save to add them to the course.`);
    } catch(e) {
      showMsg(e.message, "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    const toSave = editedQs.filter(q => q._selected);
    if (!toSave.length) { showMsg("Select at least one question to save.","error"); return; }

    // Pre-save mode: queue questions to be saved after course is created
    if (isPreSave || !courseId) {
      onPendingQuestions && onPendingQuestions(toSave);
      showMsg(`${toSave.length} question${toSave.length!==1?"s":""} queued — they will be saved automatically when you create the course.`);
      setGeneratedQs(null); setEditedQs([]);
      setFile(null); setTranscript("");
      return;
    }

    setSaving(true);
    try {
      const result = await api.saveAiQuestions(courseId, toSave);
      showMsg(`${result.saved} question${result.saved!==1?"s":""} saved to "${courseTitle}".`);
      setGeneratedQs(null); setEditedQs([]);
      setFile(null); setTranscript("");
      onQuestionsAdded && onQuestionsAdded();
    } catch(e) { showMsg(e.message,"error"); }
    finally { setSaving(false); }
  };

  const updateQ = (i, field, val) => {
    setEditedQs(prev => prev.map((q,idx) => idx===i ? {...q,[field]:val} : q));
  };

  const updateOption = (qi, oi, val) => {
    setEditedQs(prev => prev.map((q,idx) => {
      if (idx !== qi) return q;
      const opts = [...q.options];
      opts[oi] = val;
      return {...q, options:opts};
    }));
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === "application/pdf") setFile(dropped);
    else showMsg("Only PDF files are accepted.","error");
  };

  return (
    <div style={{ background:"linear-gradient(135deg,#1a2533 0%,#1a5276 100%)", borderRadius:12, padding:28, marginTop:20 }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:6 }}>
        <div style={{ width:32, height:32, background:"rgba(255,255,255,0.15)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>✦</div>
        <div>
          <p style={{ margin:0, fontWeight:700, fontSize:15, color:"#fff" }}>AI Question Generator</p>
          <p style={{ margin:0, fontSize:12, color:"rgba(255,255,255,0.6)" }}>
            {isPreSave
              ? "Generate questions now — they'll be saved automatically when you create the course"
              : "Upload a PDF or paste a video transcript — Claude generates quiz questions automatically"}
          </p>
        </div>
        {pendingCount > 0 && (
          <div style={{ marginLeft:"auto", background:"rgba(74,222,128,0.2)", border:"1px solid rgba(74,222,128,0.4)", borderRadius:8, padding:"4px 12px", fontSize:12, color:"#4ade80", fontWeight:600, whiteSpace:"nowrap" }}>
            ✓ {pendingCount} queued
          </div>
        )}
      </div>

      <div style={{ height:1, background:"rgba(255,255,255,0.15)", margin:"16px 0" }}/>

      {msg.text && (
        <div style={{ background:msg.type==="error"?"rgba(192,57,43,0.9)":"rgba(26,122,74,0.9)", borderRadius:8, padding:"10px 14px", marginBottom:16, color:"#fff", fontSize:13, fontWeight:500, lineHeight:1.5 }}>
          {msg.text}
        </div>
      )}

      {/* Mode selector */}
      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {[{id:"pdf",label:"Upload PDF",desc:"Policy document, manual or guide"},{id:"transcript",label:"Paste Transcript",desc:"Video transcript or any text"}].map(m => (
          <button key={m.id} onClick={()=>setMode(m.id)} style={{
            flex:1, padding:"12px 16px", borderRadius:8, cursor:"pointer", textAlign:"left",
            border:`2px solid ${mode===m.id?"rgba(255,255,255,0.8)":"rgba(255,255,255,0.2)"}`,
            background:mode===m.id?"rgba(255,255,255,0.15)":"transparent"
          }}>
            <p style={{ margin:0, fontWeight:700, fontSize:13, color:"#fff" }}>{m.label}</p>
            <p style={{ margin:0, fontSize:11, color:"rgba(255,255,255,0.6)", marginTop:2 }}>{m.desc}</p>
          </button>
        ))}
      </div>

      {/* PDF upload */}
      {mode === "pdf" && (
        <div
          onDragOver={e=>{e.preventDefault();setDragOver(true);}}
          onDragLeave={()=>setDragOver(false)}
          onDrop={handleDrop}
          onClick={()=>fileInputRef.current?.click()}
          style={{ border:`2px dashed ${dragOver?"#fff":"rgba(255,255,255,0.4)"}`, borderRadius:10, padding:"28px 20px", textAlign:"center", cursor:"pointer", background:dragOver?"rgba(255,255,255,0.1)":"rgba(255,255,255,0.05)", transition:"all 0.2s", marginBottom:16 }}>
          <input ref={fileInputRef} type="file" accept=".pdf,application/pdf" style={{ display:"none" }} onChange={e=>{ if(e.target.files[0]) setFile(e.target.files[0]); }}/>
          {file ? (
            <div>
              <p style={{ margin:0, fontWeight:700, color:"#fff", fontSize:14 }}>📄 {file.name}</p>
              <p style={{ margin:"4px 0 0", color:"rgba(255,255,255,0.6)", fontSize:12 }}>{(file.size/1024).toFixed(0)} KB · Click to change</p>
            </div>
          ) : (
            <div>
              <p style={{ margin:0, fontSize:32, marginBottom:8 }}>📤</p>
              <p style={{ margin:0, fontWeight:600, color:"#fff", fontSize:14 }}>Drop PDF here or click to browse</p>
              <p style={{ margin:"4px 0 0", color:"rgba(255,255,255,0.5)", fontSize:12 }}>Max 20MB · Text-based PDFs only (not scanned images)</p>
            </div>
          )}
        </div>
      )}

      {/* Transcript input */}
      {mode === "transcript" && (
        <div style={{ marginBottom:16 }}>
          <label style={{ display:"block", fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.8)", marginBottom:6 }}>
            Video Transcript or Training Text
          </label>
          <textarea value={transcript} onChange={e=>setTranscript(e.target.value)} rows={8}
            placeholder="Paste the video transcript, course notes, or any training text here. The more detailed the content, the better the questions."
            style={{ width:"100%", padding:"12px 14px", border:"1.5px solid rgba(255,255,255,0.3)", borderRadius:8, fontSize:13, outline:"none", boxSizing:"border-box", lineHeight:1.7, fontFamily:"inherit", background:"rgba(255,255,255,0.1)", color:"#fff", resize:"vertical" }}/>
          <p style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:4 }}>{transcript.length} characters</p>
        </div>
      )}

      {/* Count + generate */}
      <div style={{ display:"flex", gap:12, alignItems:"flex-end", marginBottom:generatedQs ? 24 : 0 }}>
        <div>
          <label style={{ display:"block", fontSize:12, fontWeight:600, color:"rgba(255,255,255,0.7)", marginBottom:6 }}>Number of questions to generate</label>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {[3,5,8,10].map(n => (
              <button key={n} onClick={()=>setCount(n)} style={{ width:40, height:36, borderRadius:6, border:`1.5px solid ${count===n?"#fff":"rgba(255,255,255,0.3)"}`, background:count===n?"rgba(255,255,255,0.2)":"transparent", color:"#fff", fontWeight:count===n?700:400, fontSize:14, cursor:"pointer" }}>{n}</button>
            ))}
          </div>
        </div>
        <button onClick={handleGenerate} disabled={generating} style={{ flex:1, background:generating?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.9)", color:generating?"rgba(255,255,255,0.5)":"#1a2533", border:"none", borderRadius:8, padding:"11px 20px", fontSize:14, fontWeight:700, cursor:generating?"not-allowed":"pointer", transition:"all 0.2s" }}>
          {generating ? (
            <span style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              <span style={{ display:"inline-block", width:14, height:14, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.8s linear infinite" }}/>
              Generating questions...
            </span>
          ) : "✦ Generate Questions with AI"}
        </button>
      </div>

      {/* Generated questions review */}
      {generatedQs && generatedQs.length > 0 && (
        <div>
          <div style={{ height:1, background:"rgba(255,255,255,0.15)", margin:"20px 0 16px" }}/>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <p style={{ margin:0, fontWeight:700, fontSize:14, color:"#fff" }}>
              Review & Edit Questions ({editedQs.filter(q=>q._selected).length} of {editedQs.length} selected)
            </p>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>setEditedQs(prev=>prev.map(q=>({...q,_selected:true})))} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.4)", color:"rgba(255,255,255,0.8)", borderRadius:6, padding:"5px 12px", fontSize:12, cursor:"pointer" }}>Select All</button>
              <button onClick={()=>setEditedQs(prev=>prev.map(q=>({...q,_selected:false})))} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.4)", color:"rgba(255,255,255,0.8)", borderRadius:6, padding:"5px 12px", fontSize:12, cursor:"pointer" }}>Deselect All</button>
            </div>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {editedQs.map((q, qi) => (
              <div key={qi} style={{ background: q._selected ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)", border:`1.5px solid ${q._selected?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.1)"}`, borderRadius:10, padding:16, transition:"all 0.2s" }}>
                {/* Header row */}
                <div style={{ display:"flex", alignItems:"flex-start", gap:10, marginBottom:12 }}>
                  <button onClick={()=>updateQ(qi,"_selected",!q._selected)} style={{ width:20, height:20, borderRadius:4, border:`2px solid ${q._selected?"#fff":"rgba(255,255,255,0.4)"}`, background:q._selected?"rgba(255,255,255,0.9)":"transparent", cursor:"pointer", flexShrink:0, marginTop:2 }}>
                    {q._selected && <span style={{ color:"#1a2533", fontSize:12, fontWeight:700, display:"block", textAlign:"center", lineHeight:"16px" }}>✓</span>}
                  </button>
                  <div style={{ flex:1 }}>
                    <label style={{ display:"block", fontSize:11, fontWeight:600, color:"rgba(255,255,255,0.5)", marginBottom:4 }}>Q{qi+1}</label>
                    <textarea value={q.question} onChange={e=>updateQ(qi,"question",e.target.value)} rows={2}
                      style={{ width:"100%", padding:"8px 10px", border:"1px solid rgba(255,255,255,0.2)", borderRadius:6, fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"inherit", background:"rgba(255,255,255,0.08)", color:"#fff", resize:"vertical", fontWeight:600 }}/>
                  </div>
                </div>

                {/* Options */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, paddingLeft:30 }}>
                  {q.options.map((opt, oi) => (
                    <div key={oi} style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <button onClick={()=>updateQ(qi,"correct_index",oi)} style={{ width:20, height:20, borderRadius:"50%", border:`2px solid ${q.correct_index===oi?"#4ade80":"rgba(255,255,255,0.3)"}`, background:q.correct_index===oi?"#4ade80":"transparent", cursor:"pointer", flexShrink:0 }}/>
                      <input value={opt} onChange={e=>updateOption(qi,oi,e.target.value)}
                        style={{ flex:1, padding:"6px 10px", border:`1px solid ${q.correct_index===oi?"rgba(74,222,128,0.5)":"rgba(255,255,255,0.15)"}`, borderRadius:6, fontSize:12, outline:"none", background:q.correct_index===oi?"rgba(74,222,128,0.1)":"rgba(255,255,255,0.06)", color:"#fff", fontFamily:"inherit" }}/>
                    </div>
                  ))}
                </div>

                {/* Explanation */}
                {q.explanation && (
                  <div style={{ marginTop:10, paddingLeft:30 }}>
                    <p style={{ margin:0, fontSize:11, color:"rgba(255,255,255,0.45)", fontStyle:"italic" }}>
                      💡 {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Save button */}
          <div style={{ display:"flex", gap:10, marginTop:16 }}>
            <button onClick={handleSave} disabled={saving || editedQs.filter(q=>q._selected).length===0} style={{
              flex:1, background:saving||editedQs.filter(q=>q._selected).length===0?"rgba(255,255,255,0.2)":"rgba(255,255,255,0.9)",
              color:saving||editedQs.filter(q=>q._selected).length===0?"rgba(255,255,255,0.4)":"#1a2533",
              border:"none", borderRadius:8, padding:"12px", fontSize:14, fontWeight:700, cursor:saving?"not-allowed":"pointer"
            }}>
              {saving ? "Saving..." : isPreSave
                ? `Queue ${editedQs.filter(q=>q._selected).length} Question${editedQs.filter(q=>q._selected).length!==1?"s":""} for Course`
                : `Save ${editedQs.filter(q=>q._selected).length} Question${editedQs.filter(q=>q._selected).length!==1?"s":""} to Course`}
            </button>
            <button onClick={()=>{setGeneratedQs(null);setEditedQs([]);}} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.3)", color:"rgba(255,255,255,0.7)", borderRadius:8, padding:"12px 20px", fontSize:13, cursor:"pointer" }}>
              Discard
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── CMS: COURSE ASSIGN PANEL ─────────────────────────────────────────────────
function CourseAssignPanel({ courseId, courseTitle }) {
  const [mode, setMode] = useState("dept"); // dept | user
  const [dept, setDept] = useState(DEPARTMENTS[0]);
  const [userId, setUserId] = useState("");
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState({ dept_assignments:[], user_assignments:[] });
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),5000); };

  useEffect(() => {
    api.getUsers().then(setUsers).catch(()=>{});
    loadAssignments();
  }, [courseId]);

  const loadAssignments = async () => {
    try {
      const course = await api.getCourse(courseId);
      // We get this from analytics — for now just show a refresh note
    } catch {}
  };

  const handleDeptAssign = async () => {
    setLoading(true);
    try {
      const r = await api.assignCourseToDept(dept, courseId);
      showMsg(`Course assigned to all ${dept} employees (${r.employee_count} people). They will see it on their next login.`);
    } catch(e) { showMsg(e.message, "error"); }
    finally { setLoading(false); }
  };

  const handleUserAssign = async () => {
    if (!userId) { showMsg("Please select a user.", "error"); return; }
    setLoading(true);
    try {
      await api.assignCourseToUser(userId, courseId);
      const u = users.find(u => u.id === userId);
      showMsg(`Course assigned to ${u?.name}. They will see it on their next login.`);
      setUserId("");
    } catch(e) { showMsg(e.message, "error"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:28, marginTop:20 }}>
      <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 6px" }}>ASSIGN COURSE TO USERS</p>
      <p style={{ fontSize:13, color:"#666", margin:"0 0 16px", lineHeight:1.5 }}>
        Assigned users will see <strong>"{courseTitle}"</strong> on their dashboard when they log in. You can assign to an entire department at once or to specific individuals.
      </p>

      {msg.text && (
        <div style={{ background:msg.type==="error"?"#fff5f5":"#f0faf4", border:`1px solid ${msg.type==="error"?"#fcc":"#a8dfc0"}`, borderRadius:8, padding:"10px 14px", marginBottom:16, color:msg.type==="error"?"#c0392b":"#1a7a4a", fontSize:13, fontWeight:600 }}>
          {msg.text}
        </div>
      )}

      {/* Mode tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:20, borderBottom:"2px solid #e2e8f0" }}>
        {[{id:"dept",label:"Assign to Department"},{id:"user",label:"Assign to Individual"}].map(t => (
          <button key={t.id} onClick={()=>setMode(t.id)} style={{ padding:"9px 18px", border:"none", background:"none", fontSize:13, fontWeight:mode===t.id?700:400, color:mode===t.id?"#1a5276":"#666", borderBottom:`3px solid ${mode===t.id?"#1a5276":"transparent"}`, cursor:"pointer", marginBottom:-2 }}>{t.label}</button>
        ))}
      </div>

      {mode === "dept" && (
        <div>
          <p style={{ fontSize:13, color:"#555", margin:"0 0 14px" }}>
            All active employees in the selected department will immediately have this course appear on their dashboard.
          </p>
          <div style={{ display:"flex", gap:12, alignItems:"flex-end" }}>
            <div style={{ flex:1 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Department</label>
              <select value={dept} onChange={e=>setDept(e.target.value)} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
                <option value="All">All Departments</option>
                {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
              </select>
            </div>
            <button onClick={handleDeptAssign} disabled={loading} style={{ background:loading?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:loading?"not-allowed":"pointer", whiteSpace:"nowrap" }}>
              {loading ? "Assigning..." : `Assign to ${dept === "All" ? "Everyone" : dept} →`}
            </button>
          </div>
        </div>
      )}

      {mode === "user" && (
        <div>
          <p style={{ fontSize:13, color:"#555", margin:"0 0 14px" }}>
            Select a specific employee to assign this course to them individually.
          </p>
          <div style={{ display:"flex", gap:12, alignItems:"flex-end" }}>
            <div style={{ flex:1 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Employee</label>
              <select value={userId} onChange={e=>setUserId(e.target.value)} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
                <option value="">Select an employee...</option>
                {users.map(u=>(
                  <option key={u.id} value={u.id}>{u.name} — {u.department}</option>
                ))}
              </select>
            </div>
            <button onClick={handleUserAssign} disabled={loading||!userId} style={{ background:loading||!userId?"#ccc":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:loading||!userId?"not-allowed":"pointer", whiteSpace:"nowrap" }}>
              {loading ? "Assigning..." : "Assign →"}
            </button>
          </div>
        </div>
      )}

      <div style={{ marginTop:20, padding:"12px 16px", background:"#f8f9fb", borderRadius:8, border:"1px solid #e2e8f0" }}>
        <p style={{ margin:0, fontSize:12, color:"#888" }}>
          To see who has been assigned this course and their progress, go to the <strong>Course Management → View Analytics</strong> view.
          To remove an assignment, go to an individual employee's profile (Employees tab → click employee → Assign Training).
        </p>
      </div>
    </div>
  );
}

function CourseEditor({ course, onSave, onBack, categories, departments, isSysAdmin }) {
  const isNew = !course;
  // createdCourse holds the freshly created course so we can add questions to it
  const [createdCourse, setCreatedCourse] = useState(null);
  // The "active" course for question operations — either the passed-in course or the one just created
  const activeCourse = createdCourse || course;

  const [form, setForm] = useState({
    title: course?.title || "",
    description: course?.description || "",
    department: course?.department || "All",
    category: course?.category || "General",
    content_type: course?.content_type || "text",
    content: course?.content || "",
    video_url: course?.video_url || "",
    video_type: course?.video_type || "youtube",
    min_watch_percent: course?.min_watch_percent || 90,
    estimated_duration_mins: course?.estimated_duration_mins || 20,
    is_active: course?.is_active !== false,
    is_extra: course?.is_extra || false,
  });
  // Always load questions fresh from the API so reopening a course shows saved questions
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(!isNew);
  const [newQ, setNewQ] = useState({ question:"", options:["","","",""], correct_index:0, question_type:"mcq" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text:"", type:"" });
  const [addingQ, setAddingQ] = useState(false);
  // Queue for AI questions generated before the course has been saved
  const [pendingAiQuestions, setPendingAiQuestions] = useState([]);

  // Load questions from DB when editing an existing course
  useEffect(() => {
    if (!isNew && course?.id) {
      api.getCourse(course.id)
        .then(full => setQuestions(full.questions || []))
        .catch(() => {})
        .finally(() => setQuestionsLoading(false));
    }
  }, [isNew, course?.id]);

  const showMsg = (text, type="success") => { setMsg({text,type}); setTimeout(()=>setMsg({text:"",type:""}),5000); };

  const handleSaveCourse = async () => {
    if (!form.title) { showMsg("Title is required.","error"); return; }
    if (form.content_type==="text" && !form.content) { showMsg("Content is required for text courses.","error"); return; }
    if (form.content_type==="video" && !form.video_url) { showMsg("Video URL is required for video courses.","error"); return; }
    setSaving(true);
    try {
      if (isNew && !createdCourse) {
        // Create new course — stay on the editor so user can add questions
        const { id } = await api.createCourse(form);
        const created = await api.getCourse(id);
        setCreatedCourse(created);

        // If AI questions were generated before save, save them now automatically
        if (pendingAiQuestions.length > 0) {
          await api.saveAiQuestions(id, pendingAiQuestions);
          setPendingAiQuestions([]);
          const updated = await api.getCourse(id);
          setQuestions(updated.questions || []);
          showMsg(`Course created and ${pendingAiQuestions.length} AI-generated question${pendingAiQuestions.length !== 1 ? "s" : ""} saved! Review them below.`);
        } else {
          setQuestions(created.questions || []);
          showMsg("Course created! You can now add quiz questions below, then click Done when finished.");
        }
      } else {
        // Update existing course
        const targetId = activeCourse?.id;
        await api.updateCourse(targetId, form);
        showMsg("Changes saved.");
      }
    } catch(e) { showMsg(e.message,"error"); }
    finally { setSaving(false); }
  };

  const handleAddQuestion = async () => {
    const filled = newQ.options.filter(o=>o.trim());
    if (!newQ.question) { showMsg("Question text is required.","error"); return; }
    if (filled.length < 2) { showMsg("At least 2 options required.","error"); return; }
    if (!activeCourse?.id) { showMsg("Please save the course first before adding questions.","error"); return; }
    setAddingQ(true);
    try {
      await api.addQuestion(activeCourse.id, { ...newQ, options: newQ.options.filter(o=>o.trim()) });
      const updated = await api.getCourse(activeCourse.id);
      setQuestions(updated.questions);
      setNewQ({ question:"", options:["","","",""], correct_index:0, question_type:"mcq" });
      showMsg("Question added.");
    } catch(e) { showMsg(e.message,"error"); }
    finally { setAddingQ(false); }
  };

  const handleDeleteQuestion = async (qId) => {
    try {
      await api.deleteQuestion(activeCourse.id, qId);
      setQuestions(questions.filter(q=>q.id!==qId));
      showMsg("Question deleted.");
    } catch(e) { showMsg(e.message,"error"); }
  };

  const handleToggleActive = async () => {
    if (!activeCourse?.id) { setForm({...form, is_active:!form.is_active}); return; }
    try {
      await api.updateCourse(activeCourse.id, { is_active: !form.is_active ? 1 : 0 });
      setForm({...form, is_active:!form.is_active});
      showMsg(`Course ${!form.is_active?"activated":"deactivated"}.`);
    } catch(e) { showMsg(e.message,"error"); }
  };

  return (
    <div style={{ maxWidth:860, margin:"0 auto" }}>
      <button onClick={onBack} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0, marginBottom:20 }}>← Back to Course List</button>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h3 style={{ fontSize:20, color:"#1a2533", margin:0 }}>
          {isNew && !createdCourse ? "Create New Course" : `Edit: ${activeCourse?.title || form.title}`}
        </h3>
        {createdCourse && (
          <button onClick={onSave} style={{ background:"#1a7a4a", color:"#fff", border:"none", borderRadius:6, padding:"9px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
            Done — Back to Course List
          </button>
        )}
      </div>

      {msg.text && <div style={{ background:msg.type==="error"?"#fff5f5":"#f0faf4", border:`1px solid ${msg.type==="error"?"#fcc":"#a8dfc0"}`, borderRadius:8, padding:"10px 14px", marginBottom:16, color:msg.type==="error"?"#c0392b":"#1a7a4a", fontSize:13, fontWeight:600 }}>{msg.text}</div>}

      {/* ── Course Details ── */}
      <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:28, marginBottom:20 }}>
        <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 16px" }}>COURSE DETAILS</p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Course Title *</label>
            <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Anti-Money Laundering Refresher" style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
          </div>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Short Description</label>
            <input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Brief summary shown on the course card" style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
          </div>
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Department</label>
            <select value={form.department} onChange={e=>setForm({...form,department:e.target.value})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
              {departments.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Category</label>
            <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
              {categories.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Content Type</label>
            <div style={{ display:"flex", gap:10 }}>
              {["text","video"].map(t=>(
                <button key={t} onClick={()=>setForm({...form,content_type:t})} style={{ flex:1, padding:"10px", borderRadius:8, border:`2px solid ${form.content_type===t?"#1a5276":"#dde3ea"}`, background:form.content_type===t?"#1a527610":"#fff", color:form.content_type===t?"#1a5276":"#666", fontWeight:form.content_type===t?700:400, fontSize:13, cursor:"pointer", textTransform:"capitalize" }}>
                  {t === "video" ? "Video Course" : "Text Course"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>
              Estimated Duration (minutes)
              <span style={{ fontWeight:400, color:"#888", marginLeft:6 }}>— used for appraisal tracking</span>
            </label>
            <input type="number" min="1" max="480" value={form.estimated_duration_mins} onChange={e=>setForm({...form,estimated_duration_mins:parseInt(e.target.value)||20})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
          </div>
        </div>

        {form.content_type === "text" && (
          <div>
            <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>
              Course Content *
              <span style={{ fontWeight:400, color:"#888", marginLeft:6 }}>Use **Heading:** to bold section titles</span>
            </label>
            <textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={12} placeholder={"Introduction paragraph here.\n\n**Section One:** Content for this section.\n\n**Section Two:** Content for this section."} style={{ width:"100%", padding:"12px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:13, outline:"none", boxSizing:"border-box", lineHeight:1.7, fontFamily:"inherit", resize:"vertical" }}/>
          </div>
        )}

        {form.content_type === "video" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Video URL *</label>
              <input value={form.video_url} onChange={e=>setForm({...form,video_url:e.target.value})} placeholder="e.g. https://www.youtube.com/watch?v=..." style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
            </div>
            <div>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Video Platform</label>
              <select value={form.video_type} onChange={e=>setForm({...form,video_type:e.target.value})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="mp4">Direct MP4 URL</option>
              </select>
            </div>
            <div>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>
                Minimum Watch % to unlock quiz
                <span style={{ fontWeight:400, color:"#888", marginLeft:6 }}>Anti-skip enforcement</span>
              </label>
              <input type="number" min="10" max="100" value={form.min_watch_percent} onChange={e=>setForm({...form,min_watch_percent:parseInt(e.target.value)||90})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
            </div>
            <div style={{ gridColumn:"1/-1" }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Additional Text Content (optional — shown alongside video)</label>
              <textarea value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={4} placeholder="Optional notes or transcript shown below the video" style={{ width:"100%", padding:"12px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:13, outline:"none", boxSizing:"border-box", lineHeight:1.7, fontFamily:"inherit" }}/>
            </div>
          </div>
        )}

        <div style={{ display:"flex", gap:12, marginTop:20, paddingTop:20, borderTop:"1px solid #e2e8f0" }}>
          <button onClick={handleSaveCourse} disabled={saving} style={{ background:saving?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:saving?"not-allowed":"pointer" }}>
            {saving ? "Saving..." : (isNew && !createdCourse) ? "Create Course" : "Save Changes"}
          </button>
          {activeCourse?.id && (
            <button onClick={handleToggleActive} style={{ background:"transparent", color:form.is_active?"#c0392b":"#1a7a4a", border:`1px solid ${form.is_active?"#c0392b":"#1a7a4a"}`, borderRadius:6, padding:"11px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              {form.is_active ? "Deactivate Course" : "Activate Course"}
            </button>
          )}
          {activeCourse?.id && isSysAdmin && (
            <button onClick={async()=>{ if(!window.confirm("Delete this course? This cannot be undone.")) return; await api.deleteCourse(activeCourse.id); onSave(); }} style={{ background:"transparent", color:"#c0392b", border:"1px solid #c0392b", borderRadius:6, padding:"11px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Delete Course
            </button>
          )}
        </div>
      </div>

      {/* ── AI Question Generator — shown always, handles pre-save and post-save ── */}
      <AIQuestionGenerator
        courseId={activeCourse?.id || null}
        courseTitle={activeCourse?.title || form.title || "this course"}
        isPreSave={!activeCourse?.id}
        pendingCount={pendingAiQuestions.length}
        onQuestionsAdded={async () => {
          // Post-save: refresh questions list
          if (activeCourse?.id) {
            setQuestionsLoading(true);
            try {
              const updated = await api.getCourse(activeCourse.id);
              setQuestions(updated.questions || []);
            } catch {}
            finally { setQuestionsLoading(false); }
          }
        }}
        onPendingQuestions={(qs) => {
          // Pre-save: store questions to be saved when course is created
          setPendingAiQuestions(qs);
        }}
      />

      {/* ── Questions panel — shown once a course exists ── */}
      {activeCourse?.id ? (
        <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:28, marginTop:4 }}>
          <p style={{ fontSize:13, fontWeight:700, color:"#888", letterSpacing:0.5, margin:"0 0 16px" }}>
            QUIZ QUESTIONS ({questions.length})
            {questionsLoading && <span style={{ fontWeight:400, color:"#aaa", marginLeft:8 }}>Loading...</span>}
          </p>

          {!questionsLoading && questions.length === 0 && (
            <div style={{ background:"#fff8e1", border:"1px solid #f0c040", borderRadius:8, padding:"12px 16px", marginBottom:16 }}>
              <p style={{ margin:0, fontSize:13, color:"#7d4e0f" }}>No questions yet. Use the AI generator above or add questions manually below.</p>
            </div>
          )}

          {questions.map((q,i)=>(
            <div key={q.id} style={{ background:"#f8f9fb", border:"1px solid #e2e8f0", borderRadius:8, padding:"14px 16px", marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ flex:1 }}>
                  <p style={{ margin:"0 0 8px", fontWeight:600, fontSize:13, color:"#1a2533" }}>Q{i+1}: {q.question}</p>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                    {q.options.map((opt,j)=>(
                      <span key={j} style={{ fontSize:12, padding:"3px 10px", borderRadius:20, background:j===q.correct_index?"#1a7a4a":"#e8ecf0", color:j===q.correct_index?"#fff":"#555", fontWeight:j===q.correct_index?600:400 }}>
                        {j===q.correct_index?"✓ ":""}{opt}
                      </span>
                    ))}
                  </div>
                </div>
                <button onClick={()=>handleDeleteQuestion(q.id)} style={{ background:"transparent", border:"1px solid #fcc", color:"#c0392b", borderRadius:6, padding:"4px 10px", fontSize:11, cursor:"pointer", marginLeft:10 }}>Delete</button>
              </div>
            </div>
          ))}

          {/* Add new question */}
          <div style={{ marginTop:20, paddingTop:20, borderTop:"1px solid #e2e8f0" }}>
            <p style={{ fontSize:13, fontWeight:700, color:"#555", margin:"0 0 12px" }}>Add New Question</p>
            <div style={{ marginBottom:12 }}>
              <label style={{ display:"block", fontSize:12, fontWeight:600, color:"#888", marginBottom:4 }}>Question</label>
              <input value={newQ.question} onChange={e=>setNewQ({...newQ,question:e.target.value})} placeholder="Type your question here" style={{ width:"100%", padding:"10px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:13, outline:"none", boxSizing:"border-box" }}/>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
              {newQ.options.map((opt,i)=>(
                <div key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <button onClick={()=>setNewQ({...newQ,correct_index:i})} style={{ width:22, height:22, borderRadius:"50%", border:`2px solid ${newQ.correct_index===i?"#1a7a4a":"#dde3ea"}`, background:newQ.correct_index===i?"#1a7a4a":"#fff", cursor:"pointer", flexShrink:0 }}/>
                  <input value={opt} onChange={e=>{ const o=[...newQ.options]; o[i]=e.target.value; setNewQ({...newQ,options:o}); }} placeholder={`Option ${i+1}${i<2?" (required)":""}`} style={{ flex:1, padding:"8px 12px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:13, outline:"none" }}/>
                </div>
              ))}
            </div>
            <p style={{ fontSize:11, color:"#888", margin:"0 0 12px" }}>Click the circle next to an option to mark it as the correct answer.</p>
            <button onClick={handleAddQuestion} disabled={addingQ} style={{ background:addingQ?"#aaa":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"9px 20px", fontSize:13, fontWeight:600, cursor:addingQ?"not-allowed":"pointer" }}>
              {addingQ?"Adding...":"Add Question"}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ background:"#f4f6f8", border:"1px dashed #dde3ea", borderRadius:10, padding:"16px 20px", marginTop:4, textAlign:"center", color:"#888", fontSize:13 }}>
          {pendingAiQuestions.length > 0
            ? <span style={{ color:"#1a7a4a", fontWeight:600 }}>✓ {pendingAiQuestions.length} AI-generated question{pendingAiQuestions.length!==1?"s":""} ready — they will be saved when you create the course above.</span>
            : "Save the course above first — the questions panel will appear here. Or use the AI generator above to prepare questions in advance."}
        </div>
      )}

      {/* ── Assign Course ── shown once a course has been created/saved */}
      {activeCourse?.id && <CourseAssignPanel courseId={activeCourse.id} courseTitle={activeCourse?.title || form.title} />}
    </div>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
function AdminPanel({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState("employees");
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [filter, setFilter] = useState("All");
  const [showNewUser, setShowNewUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ email:"", name:"", department:DEPARTMENTS[0], role:"employee" });
  const [createResult, setCreateResult] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const isSysAdmin = currentUser.role === "sysadmin";

  const loadUsers = useCallback(async () => {
    try { setEmployees(await api.getUsers()); } catch {}
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const filtered = filter==="All" ? employees : employees.filter(e => e.department===filter);
  const completed = employees.filter(e => e.policies_done && e.dept_done).length;

  if (selectedEmp) return (
    <EmployeeDetail emp={selectedEmp} onBack={() => { setSelectedEmp(null); loadUsers(); }} currentUserRole={currentUser.role} />
  );

  const handleCreateUser = async () => {
    setCreateError(""); setCreating(true);
    try {
      const result = await api.createUser(newUserForm);
      setCreateResult(result);
      setNewUserForm({ email:"", name:"", department:DEPARTMENTS[0], role:"employee" });
      loadUsers();
    } catch(e) { setCreateError(e.message); }
    finally { setCreating(false); }
  };

  const adminTabs = [
    { id:"employees", label:"Employees" },
    { id:"courses", label:"Course Management" },
    { id:"reports", label:"Reports & Exports" },
    { id:"bulk-assign", label:"Bulk Assign Training" },
    { id:"notifications", label:"Notifications" },
    { id:"audit", label:"Audit Log" },
  ];

  return (
    <div style={{ maxWidth:1100, margin:"0 auto" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
            <h2 style={{ fontSize:22, color:"#1a2533", margin:0 }}>Admin Dashboard</h2>
            <RoleBadge role={currentUser.role}/>
          </div>
          <p style={{ color:"#888", fontSize:13, margin:0 }}>{isSysAdmin ? "System Administrator — full access." : "HR Administrator — manage training and view progress."}</p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          {isSysAdmin && activeTab==="employees" && (
            <button onClick={() => { setShowNewUser(!showNewUser); setCreateResult(null); setCreateError(""); }}
              style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"9px 18px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              {showNewUser ? "Cancel" : "+ Add New User"}
            </button>
          )}
          <button onClick={onLogout} style={{ background:"transparent", border:"2px solid #dde3ea", borderRadius:6, padding:"8px 18px", cursor:"pointer", color:"#555", fontSize:13 }}>Sign Out</button>
        </div>
      </div>

      {/* Tab nav */}
      <div style={{ display:"flex", gap:2, borderBottom:"2px solid #e2e8f0", marginBottom:28 }}>
        {adminTabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            padding:"10px 20px", border:"none", background:"none", fontSize:13,
            fontWeight: activeTab===t.id ? 700 : 400,
            color: activeTab===t.id ? "#1a5276" : "#666",
            borderBottom: `3px solid ${activeTab===t.id ? "#1a5276" : "transparent"}`,
            cursor:"pointer", marginBottom:-2
          }}>{t.label}</button>
        ))}
      </div>

      {/* Reports Tab */}
      {activeTab === "reports" && <ReportsTab />}
      {/* Course Management Tab */}
      {activeTab === "courses" && <CourseManagementTab currentUserRole={currentUser.role} />}
      {/* Bulk Assign Tab */}
      {activeTab === "bulk-assign" && <BulkAssignTab />}
      {/* Notifications Tab */}
      {activeTab === "notifications" && <NotificationsTab />}
      {/* Audit Log Tab */}
      {activeTab === "audit" && <AuditLogTab currentUserRole={currentUser.role} />}

      {/* Employees Tab */}
      {activeTab === "employees" && (
        <>
          {showNewUser && isSysAdmin && (
            <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:28, marginBottom:24 }}>
              <h3 style={{ margin:"0 0 20px", fontSize:16, color:"#1a2533" }}>Create New User Account</h3>
              {createResult ? (
                <div>
                  <div style={{ background:"#f0faf4", border:"1px solid #a8dfc0", borderRadius:10, padding:"20px 24px", marginBottom:16 }}>
                    <p style={{ margin:"0 0 8px", fontWeight:700, fontSize:15, color:"#1a7a4a" }}>Account Created Successfully</p>
                    <p style={{ margin:"0 0 8px", fontSize:13, color:"#555" }}>Account for <strong>{createResult.name}</strong> ({createResult.email}) has been created.</p>
                    <p style={{ margin:"0 0 4px", fontSize:13, color:"#555" }}>{createResult.email_sent ? "A welcome email with login instructions has been sent to the user." : "Welcome email could not be sent. Share the temporary password below:"}</p>
                    {!createResult.email_sent && <div style={{ background:"#f4f6f8", borderRadius:8, padding:"10px 14px", marginTop:10 }}><p style={{ margin:0, fontSize:13 }}>Temporary password: <code style={{ fontWeight:700, background:"#e2e8f0", padding:"2px 8px", borderRadius:4 }}>{createResult.temp_password}</code></p></div>}
                    <p style={{ margin:"10px 0 0", fontSize:12, color:"#888" }}>The user will be required to set their own password on first login.</p>
                  </div>
                  <button onClick={() => setCreateResult(null)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"9px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Create Another</button>
                </div>
              ) : (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                  {createError && <div style={{ gridColumn:"1/-1", background:"#fff5f5", border:"1px solid #fcc", borderRadius:8, padding:"10px 14px", color:"#c0392b", fontSize:13 }}>{createError}</div>}
                  {[{label:"Full Name",key:"name",type:"text",ph:"e.g. John Mensah"},{label:"Email Address",key:"email",type:"email",ph:"john.mensah@teachersfund.com"}].map(f => (
                    <div key={f.key}>
                      <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>{f.label}</label>
                      <input type={f.type} value={newUserForm[f.key]} onChange={e => setNewUserForm({...newUserForm,[f.key]:e.target.value})} placeholder={f.ph} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
                    </div>
                  ))}
                  <div>
                    <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Department</label>
                    <select value={newUserForm.department} onChange={e => setNewUserForm({...newUserForm,department:e.target.value})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
                      {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Role</label>
                    <select value={newUserForm.role} onChange={e => setNewUserForm({...newUserForm,role:e.target.value})} style={{ width:"100%", padding:"11px 14px", border:"1.5px solid #dde3ea", borderRadius:8, fontSize:14, outline:"none", background:"#fff" }}>
                      <option value="employee">Employee</option>
                      <option value="hradmin">HR Admin</option>
                      <option value="sysadmin">System Admin</option>
                    </select>
                  </div>
                  <div style={{ gridColumn:"1/-1" }}>
                    <button onClick={handleCreateUser} disabled={creating||!newUserForm.name||!newUserForm.email} style={{ background:creating||!newUserForm.name||!newUserForm.email?"#ccc":"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"11px 24px", fontSize:14, fontWeight:600, cursor:creating?"not-allowed":"pointer" }}>
                      {creating ? "Creating Account..." : "Create Account & Send Welcome Email"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
            {[{label:"Total Employees",value:employees.length,color:"#1a5276"},{label:"Fully Completed",value:completed,color:"#1a7a4a"},{label:"In Progress",value:employees.length-completed,color:"#d68910"},{label:"Completion Rate",value:`${employees.length?Math.round((completed/employees.length)*100):0}%`,color:"#7d3c98"}].map(s => (
              <div key={s.label} style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, padding:"18px 20px" }}>
                <div style={{ fontSize:26, fontWeight:700, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:13, color:"#888", marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:10, overflow:"hidden" }}>
            <div style={{ padding:"14px 20px", borderBottom:"1px solid #e2e8f0", display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
              <span style={{ fontSize:13, fontWeight:600, color:"#444", marginRight:8 }}>Filter:</span>
              {["All",...DEPARTMENTS].map(d => <button key={d} onClick={() => setFilter(d)} style={{ padding:"4px 12px", borderRadius:20, border:`1px solid ${filter===d?"#1a5276":"#dde3ea"}`, background:filter===d?"#1a5276":"transparent", color:filter===d?"#fff":"#555", fontSize:12, cursor:"pointer", fontWeight:filter===d?600:400 }}>{d}</button>)}
            </div>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead><tr style={{ background:"#f8f9fa" }}>
                {["Employee","Email","Dept","Policies","Dept. Training","Modules Passed","Retries",""].map(h => <th key={h} style={{ textAlign:"left", padding:"11px 16px", fontSize:11, color:"#888", fontWeight:700, letterSpacing:0.5 }}>{h.toUpperCase()}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map(emp => (
                  <tr key={emp.id} onClick={() => setSelectedEmp(emp)} style={{ borderTop:"1px solid #f0f3f6", cursor:"pointer" }}
                    onMouseEnter={e => e.currentTarget.style.background="#f8f9fb"} onMouseLeave={e => e.currentTarget.style.background=""}>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <div style={{ width:32, height:32, borderRadius:"50%", background:"#1a527622", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#1a5276" }}>{emp.name.split(" ").map(n=>n[0]).join("")}</div>
                        <span style={{ fontWeight:600, fontSize:14, color:"#1a2533" }}>{emp.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:"13px 16px", fontSize:12, color:"#666" }}>{emp.email}</td>
                    <td style={{ padding:"13px 16px" }}><Badge>{emp.department}</Badge></td>
                    <td style={{ padding:"13px 16px" }}><span style={{ color:emp.policies_done?"#1a7a4a":"#c0392b", fontWeight:600, fontSize:13 }}>{emp.policies_done?"✓":"✗"}</span></td>
                    <td style={{ padding:"13px 16px" }}><span style={{ color:emp.dept_done?"#1a7a4a":"#c0392b", fontWeight:600, fontSize:13 }}>{emp.dept_done?"✓":"✗"}</span></td>
                    <td style={{ padding:"13px 16px", fontSize:13, color:"#555", fontWeight:600 }}>{emp.modules_passed}</td>
                    <td style={{ padding:"13px 16px", fontSize:13, color:emp.quiz_failures>2?"#c0392b":"#555", fontWeight:emp.quiz_failures>0?600:400 }}>{emp.quiz_failures}</td>
                    <td style={{ padding:"13px 16px", fontSize:12, color:"#1a5276", fontWeight:600 }}>View →</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p style={{ textAlign:"center", color:"#aaa", padding:"32px 0" }}>No employees found.</p>}
          </div>
        </>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("login");
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email:"", password:"", showPass:false });
  const [loginError, setLoginError] = useState("");
  const [assignedExtras, setAssignedExtras] = useState([]);
  const [policiesDone, setPoliciesDone] = useState(false);
  const [deptDone, setDeptDone] = useState(false);
  const [policyPassedMinis, setPolicyPassedMinis] = useState([]);
  const [deptPassedMinis, setDeptPassedMinis] = useState([]);

  const progress = [policiesDone, deptDone].filter(Boolean).length;

  const loadMyProgress = useCallback(async () => {
    try {
      const { progress: prog, assigned_modules } = await api.myProgress();
      setAssignedExtras(assigned_modules);
      setPoliciesDone(prog.some(p => p.section==="policies" && p.module_id==="final_quiz" && p.status==="passed"));
      setDeptDone(prog.some(p => p.section==="dept_training" && p.module_id==="final_quiz" && p.status==="passed"));
      // Restore which module mini-quizzes were already passed
      setPolicyPassedMinis(
        prog.filter(p => p.section==="policies" && p.module_id!=="final_quiz" && p.status==="passed")
            .map(p => p.module_id)
      );
      setDeptPassedMinis(
        prog.filter(p => p.section==="dept_training" && p.module_id!=="final_quiz" && p.status==="passed")
            .map(p => p.module_id)
      );
    } catch {}
  }, []);

  useEffect(() => {
    const token = api.getToken();
    if (token) {
      api.me().then(u => {
        setUser(u);
        if (u.must_change_password) setScreen("change-password");
        else if (["sysadmin","hradmin"].includes(u.role)) setScreen("admin");
        else { setScreen("home"); loadMyProgress(); }
      }).catch(() => { api.clearToken(); });
    }
  }, [loadMyProgress]);

  const handleLogin = async () => {
    setLoginError("");
    try {
      const { token, user: u } = await api.login(loginForm.email, loginForm.password);
      api.setToken(token);
      setUser(u);
      if (u.must_change_password) setScreen("change-password");
      else if (["sysadmin","hradmin"].includes(u.role)) setScreen("admin");
      else { setScreen("home"); loadMyProgress(); }
    } catch(e) { setLoginError(e.message); }
  };

  const handleLogout = () => { api.clearToken(); setUser(null); setScreen("login"); setLoginForm({email:"",password:"",showPass:false}); setPoliciesDone(false); setDeptDone(false); setPolicyPassedMinis([]); setDeptPassedMinis([]); setLoginError(""); };

  if (screen === "change-password") return <ChangePasswordScreen onSuccess={() => { api.me().then(u => { setUser(u); if(["sysadmin","hradmin"].includes(u.role)) setScreen("admin"); else { setScreen("home"); loadMyProgress(); } }); }} />;
  if (screen === "admin") return (
    <Layout user={user} onLogout={handleLogout}>
      <AdminPanel currentUser={user} onLogout={handleLogout} />
    </Layout>
  );
  if (screen === "my-courses") return (
    <Layout user={user} onLogout={handleLogout}>
      <MyCourses onBack={() => setScreen("home")} />
    </Layout>
  );

  if (screen === "complete") return (
    <Layout user={user} onLogout={handleLogout}>
      <button onClick={() => setScreen("home")} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0, marginBottom:12 }}>← Back</button>
      <Certificate name={user.name} dept={user.department} email={user.email} />
    </Layout>
  );
  if (screen === "policies") return (
    <Layout user={user} onLogout={handleLogout}>
      <div style={{ marginBottom:24 }}>
        <button onClick={() => setScreen("home")} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0 }}>← Back to Dashboard</button>
        <h2 style={{ fontSize:22, color:"#1a2533", margin:"10px 0 4px" }}>Company Policies</h2>
        <p style={{ color:"#777", fontSize:14, margin:0 }}>Read each policy, pass the module quiz (100% required), then complete the final quiz.</p>
      </div>
      <PolicyModule
        userId={user?.id}
        initialPassedMinis={policyPassedMinis}
        onMiniPass={(id) => setPolicyPassedMinis(prev => prev.includes(id) ? prev : [...prev, id])}
        onComplete={() => { setPoliciesDone(true); setScreen("home"); }}
      />
    </Layout>
  );
  if (screen === "dept-training") return (
    <Layout user={user} onLogout={handleLogout}>
      <div style={{ marginBottom:24 }}>
        <button onClick={() => setScreen("home")} style={{ background:"none", border:"none", color:"#1a5276", cursor:"pointer", fontSize:14, padding:0 }}>← Back to Dashboard</button>
        <h2 style={{ fontSize:22, color:"#1a2533", margin:"10px 0 4px" }}>{user?.department} Department Training</h2>
        <p style={{ color:"#777", fontSize:14, margin:0 }}>Complete each module, pass its quiz (100% required), then take the final department quiz.</p>
      </div>
      <DeptModule
        dept={user?.department}
        userId={user?.id}
        assignedExtras={assignedExtras}
        alreadyCompleted={deptDone}
        initialPassedMinis={deptPassedMinis}
        onMiniPass={(id) => setDeptPassedMinis(prev => prev.includes(id) ? prev : [...prev, id])}
        onComplete={() => { setDeptDone(true); setScreen("home"); }}
      />
    </Layout>
  );
  if (screen === "home") return (
    <Layout user={user} onLogout={handleLogout}>
      <div style={{ maxWidth:800, margin:"0 auto" }}>
        <div style={{ marginBottom:32 }}>
          <h2 style={{ fontSize:24, color:"#1a2533", margin:"0 0 6px" }}>Welcome, {user?.name.split(" ")[0]}!</h2>
          <p style={{ color:"#666", margin:0 }}>Complete both sections to finish your onboarding.</p>
        </div>
        <div style={{ background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:"20px 24px", marginBottom:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <p style={{ margin:0, fontWeight:600, color:"#1a2533" }}>Overall Completion</p>
            <span style={{ fontSize:14, fontWeight:700, color:"#1a5276" }}>{Math.round((progress/2)*100)}%</span>
          </div>
          <ProgressBar value={progress} max={2} color="#1a7a4a" />
        </div>
        {assignedExtras.length > 0 && (
          <div style={{ background:"#fff", border:"1px solid #d68910", borderRadius:12, padding:"16px 24px", marginBottom:24 }}>
            <p style={{ margin:"0 0 6px", fontWeight:600, color:"#d68910", fontSize:14 }}>New Training Assigned to You</p>
            <p style={{ margin:0, fontSize:13, color:"#555" }}>{assignedExtras.map(id => EXTRA_MODULES[id]?.title).filter(Boolean).join(", ")}. These appear in your department training section.</p>
          </div>
        )}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:24 }}>
          {[
            { key:"policies", done:policiesDone, title:"Company Policies", desc:"Read all 6 policy documents and pass a quiz after each one (100% required), then complete the final policy quiz.", screen:"policies", lock:false, hasNew:false },
            { key:"dept", done:deptDone, title:`${user?.department} Training`, desc:`Complete all modules including any extras assigned to you. Pass a quiz after each module (100% required), then take the final quiz.`, screen:"dept-training", lock:!policiesDone, hasNew: deptDone && assignedExtras.length > 0 },
          ].map(item => (
            <div key={item.key} style={{ background:"#fff", border:`1px solid ${item.hasNew ? "#d6891066" : item.done?"#1a7a4a44":"#e2e8f0"}`, borderRadius:12, padding:24, position:"relative", overflow:"hidden" }}>
              {item.done && !item.hasNew && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#1a7a4a" }}/>}
              {item.hasNew && <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:"#d68910" }}/>}
              <h3 style={{ fontSize:17, color:"#1a2533", margin:"0 0 8px" }}>{item.title}</h3>
              <p style={{ color:"#666", fontSize:13, lineHeight:1.6, margin:"0 0 20px" }}>{item.desc}</p>
              {item.hasNew ? (
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
                    <span style={{ color:"#1a7a4a", fontWeight:700, fontSize:13 }}>✓ Core training complete</span>
                    <span style={{ background:"#d68910", color:"#fff", fontSize:10, fontWeight:700, borderRadius:10, padding:"2px 8px" }}>NEW MODULE</span>
                  </div>
                  <button onClick={() => setScreen(item.screen)} style={{ background:"#d68910", color:"#fff", border:"none", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                    View New Module →
                  </button>
                </div>
              ) : item.done ? (
                <span style={{ color:"#1a7a4a", fontWeight:700, fontSize:14 }}>✓ Completed</span>
              ) : item.lock ? (
                <span style={{ color:"#aaa", fontSize:14 }}>Complete Policies first</span>
              ) : (
                <button onClick={() => setScreen(item.screen)} style={{ background:"#1a5276", color:"#fff", border:"none", borderRadius:6, padding:"10px 20px", fontSize:13, fontWeight:600, cursor:"pointer" }}>Start →</button>
              )}
            </div>
          ))}
        </div>
        {policiesDone && deptDone && (
          <div style={{ background:"linear-gradient(135deg,#1a7a4a,#27ae60)", borderRadius:12, padding:28, color:"#fff", textAlign:"center", marginBottom:20 }}>
            <h3 style={{ fontSize:20, margin:"0 0 8px" }}>Onboarding Complete!</h3>
            <p style={{ opacity:0.85, margin:"0 0 20px", fontSize:14 }}>Congratulations! You have successfully completed all onboarding requirements.</p>
            <button onClick={() => setScreen("complete")} style={{ background:"#fff", color:"#1a7a4a", border:"none", borderRadius:6, padding:"12px 28px", fontSize:14, fontWeight:700, cursor:"pointer" }}>View & Send Certificate</button>
          </div>
        )}
        {/* CMS Courses section — always visible if assigned */}
        <CMSCoursesWidget onOpen={() => setScreen("my-courses")} />
      </div>
    </Layout>
  );

  // LOGIN
  return (
    <div style={{ minHeight:"100vh", background:"#f0f3f7", display:"flex", flexDirection:"column" }}>
      <div style={{ background:"#1a2533", padding:"0 32px", height:64, display:"flex", alignItems:"center" }}>
        <span style={{ color:"#fff", fontWeight:700, fontSize:18 }}>◈ OnboardIQ</span>
        <span style={{ color:"#ffffff44", margin:"0 12px" }}>|</span>
        <span style={{ color:"#aaa", fontSize:13 }}>Employee Onboarding Portal — Teachers Fund</span>
      </div>
      <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
        <div style={{ width:"100%", maxWidth:420 }}>
          <div style={{ textAlign:"center", marginBottom:36 }}>
            <div style={{ width:64, height:64, background:"#1a5276", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 16px" }}>◈</div>
            <h1 style={{ fontSize:26, color:"#1a2533", margin:"0 0 8px", fontWeight:700 }}>Welcome Aboard</h1>
            <p style={{ color:"#777", fontSize:14, margin:0 }}>Sign in to begin your onboarding journey</p>
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", padding:32, boxShadow:"0 4px 20px rgba(0,0,0,0.06)" }}>
            {loginError && <div style={{ background:"#fff5f5", border:"1px solid #fcc", borderRadius:8, padding:"10px 14px", marginBottom:16, color:"#c0392b", fontSize:13 }}>{loginError}</div>}
            <div style={{ marginBottom:16 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Email Address</label>
              <input type="email" value={loginForm.email} onChange={e => setLoginForm({...loginForm,email:e.target.value})} onKeyDown={e => e.key==="Enter" && handleLogin()} placeholder="yourname@teachersfund.com" style={{ width:"100%", padding:"11px 14px", border:`1.5px solid ${loginError?"#fcc":"#dde3ea"}`, borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={{ display:"block", fontSize:13, fontWeight:600, color:"#555", marginBottom:6 }}>Password</label>
              <div style={{ position:"relative" }}>
                <input type={loginForm.showPass?"text":"password"} value={loginForm.password} onChange={e => setLoginForm({...loginForm,password:e.target.value})} onKeyDown={e => e.key==="Enter" && handleLogin()} placeholder="Enter your password" style={{ width:"100%", padding:"11px 44px 11px 14px", border:`1.5px solid ${loginError?"#fcc":"#dde3ea"}`, borderRadius:8, fontSize:14, outline:"none", boxSizing:"border-box" }}/>
                <button onClick={() => setLoginForm({...loginForm,showPass:!loginForm.showPass})} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#888", fontSize:11, fontWeight:600 }}>{loginForm.showPass?"HIDE":"SHOW"}</button>
              </div>
            </div>
            <button onClick={handleLogin} style={{ width:"100%", background:"#1a5276", color:"#fff", border:"none", borderRadius:8, padding:"13px", fontSize:15, fontWeight:700, cursor:"pointer" }}>Sign In →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Layout({ children, user, onLogout }) {
  return (
    <div style={{ minHeight:"100vh", background:"#f0f3f7" }}>
      <div style={{ background:"#1a2533", padding:"0 32px", display:"flex", alignItems:"center", justifyContent:"space-between", height:64, position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ color:"#fff", fontWeight:700, fontSize:18 }}>◈ OnboardIQ</span>
          <span style={{ color:"#ffffff44", margin:"0 4px" }}>|</span>
          <span style={{ color:"#aaa", fontSize:13 }}>Employee Onboarding Portal</span>
        </div>
        {user && (
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ textAlign:"right" }}>
              <p style={{ margin:0, color:"#fff", fontSize:13, fontWeight:600 }}>{user.name}</p>
              <p style={{ margin:0, color:"#aaa", fontSize:12 }}>{user.email}</p>
            </div>
            <button onClick={onLogout} style={{ background:"transparent", border:"1px solid #ffffff33", color:"#ccc", borderRadius:6, padding:"6px 14px", cursor:"pointer", fontSize:12 }}>Sign Out</button>
          </div>
        )}
      </div>
      <main style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>{children}</main>
    </div>
  );
}