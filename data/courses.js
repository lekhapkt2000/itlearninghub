/*
 * Danh mục môn học của IT Learning Hub - Nguồn dữ liệu duy nhất cho trang chủ (vi + en)
 * và danh sách mã môn trong dashboard.
 *
 * Mở môn cho kỳ mới:
 *   1. Thêm (hoặc sửa) học kỳ trong TERMS, đặt current: true cho kỳ đang diễn ra.
 *   2. Ở môn tương ứng: Đặt term = id của kỳ đó và status = 'active'.
 *   3. Môn có đồ án dùng cổng đồ án: Điền project (trang yêu cầu đồ án).
 * Học kỳ chỉ dùng để chọn môn cho trang chủ và sắp xếp trong admin, không hiện trên trang sinh viên.
 * Môn chưa xếp kỳ: term = '' và status = 'coming-soon', hiện ở nhóm "Sắp mở".
 * info: Mỗi tuần [số bài tập, số phần nội dung, số từ] để hiện trên thẻ ở đầu trang chủ. 0 bài tập = Chưa có trang bài tập riêng.
 * Đường dẫn tính từ trang chủ của từng ngôn ngữ (courses/... và en/courses/... song song nhau).
 */
window.TERMS = [
  { id: '2026-1', vi: 'Học kỳ 1 · 2026-2027', en: 'Semester 1 · 2026-2027', range: '09/2026 - 01/2027', current: true }
];

window.COURSES = [
  {
    code: 'IT004',
    info: [[17, 9, 3857], [25, 8, 2151], [28, 9, 2605], [50, 9, 2581], [16, 9, 2610], [36, 14, 1642]],
    cover: 'assets/img/courses/IT004.svg',
    lucide: 'database',
    field: 'Cơ sở dữ liệu',
    fieldEn: 'Databases',
    term: '2026-1',
    status: 'active',
    hue: 'blue',
    weeks: 6,
    path: 'courses/it004/index.html',
    name: 'Cơ sở dữ liệu',
    englishName: 'Database',
    category: 'Cơ sở ngành',
    categoryEn: 'Core Foundation',
    desc: 'Nền tảng thiết kế, truy vấn và quản trị cơ sở dữ liệu quan hệ bằng SQL Server, từ mô hình dữ liệu đến trigger.',
    descEn: 'Designing, querying and administering relational databases with SQL Server, from data modeling to triggers.',
    topics: ['Bảng, ràng buộc, DML', 'Truy vấn SQL nâng cao', 'Trigger & bài tổng hợp'],
    topicsEn: ['Tables, constraints, DML', 'Advanced SQL queries', 'Triggers & review'],
    icon: '<ellipse cx="10" cy="4.8" rx="6" ry="2.2"/><path d="M4 4.8v10.4c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2V4.8"/><path d="M4 10c0 1.2 2.7 2.2 6 2.2s6-1 6-2.2"/>',
    roadmap: [
      { vi: 'Nền tảng cơ sở dữ liệu', en: 'Database Fundamentals', topics: 'SSMS · Data Types · Table · Constraints · DML', topicsEn: 'SSMS · Data Types · Table · Constraints · DML' },
      { vi: 'Truy vấn dữ liệu với SQL', en: 'Querying Data with SQL', topics: 'Toán tử · Hàm · SELECT · JOIN · Subquery', topicsEn: 'Operators · Functions · SELECT · JOIN · Subquery' },
      { vi: 'Phép chia & gom nhóm', en: 'Division & Grouping', topics: 'Phép chia · GROUP BY · TOP · Kết ngoài', topicsEn: 'Division · GROUP BY · TOP · Outer Join' },
      { vi: 'Hàm mở rộng, CASE & Subquery', en: 'Extended Functions, CASE & Subqueries', topics: 'CAST · CASE · Alias · Subquery', topicsEn: 'CAST · CASE · Alias · Subquery' },
      { vi: 'Trigger', en: 'Triggers', topics: 'Cú pháp · AFTER · INSTEAD OF · Inserted/Deleted', topicsEn: 'Syntax · AFTER · INSTEAD OF · Inserted/Deleted' },
      { vi: 'Ôn tập thực hành Cơ sở dữ liệu', en: 'Database Practice Review', topics: 'Mô hình dữ liệu · JOIN · Subquery · Bài tập tổng hợp', topicsEn: 'Data Modeling · JOIN · Subquery · Comprehensive Exercises' }
    ]
  },
  {
    code: 'IS201',
    info: [[0, 7, 4341], [0, 7, 3906], [0, 7, 3892], [0, 7, 2444], [0, 6, 1783], [0, 5, 1867]],
    cover: 'assets/img/courses/IS201.svg',
    lucide: 'workflow',
    field: 'Phân tích & thiết kế',
    fieldEn: 'Analysis & Design',
    term: '2026-1',
    status: 'active',
    hue: 'indigo',
    weeks: 6,
    path: 'courses/is201/index.html',
    name: 'Phân tích thiết kế hệ thống thông tin',
    englishName: 'Information Systems Analysis and Design',
    category: 'Chuyên ngành',
    categoryEn: 'Specialization',
    desc: 'Phân tích thiết kế hệ thống hướng đối tượng bằng UML, đối chiếu chuẩn BABOK cho định hướng nghề Business Analyst.',
    descEn: 'Object-oriented systems analysis and design with UML, mapped to BABOK for a Business Analyst career path.',
    topics: ['Khảo sát & yêu cầu', 'Use-Case, Activity, Sequence', 'Class & State Diagram'],
    topicsEn: ['Survey & requirements', 'Use-Case, Activity, Sequence', 'Class & State Diagrams'],
    icon: '<rect x="2.5" y="3" width="6" height="4.4" rx="1"/><rect x="11.5" y="3" width="6" height="4.4" rx="1"/><rect x="7" y="12.6" width="6" height="4.4" rx="1"/><path d="M5.5 7.4v2.6a2 2 0 0 0 2 2h1M14.5 7.4v2.6a2 2 0 0 1-2 2h-1"/>',
    roadmap: [
      { vi: 'Khảo sát hiện trạng & Xác định yêu cầu', en: 'Current-State Survey & Requirements', topics: 'Hiện trạng · Stakeholder · Yêu cầu · SOW', topicsEn: 'Current State · Stakeholders · Requirements · SOW' },
      { vi: 'Sơ đồ Use-Case', en: 'Use-Case Diagram', topics: 'Actor · Use-Case · Include/Extend · StarUML', topicsEn: 'Actor · Use-Case · Include/Extend · StarUML' },
      { vi: 'Đặc tả Use-Case & Activity Diagram', en: 'Use-Case Specification & Activity Diagram', topics: 'Đặc tả · Precondition/Postcondition · Activity', topicsEn: 'Specification · Precondition/Postcondition · Activity' },
      { vi: 'Sequence Diagram', en: 'Sequence Diagram', topics: 'Lifeline · Message · Combined Fragment', topicsEn: 'Lifeline · Message · Combined Fragment' },
      { vi: 'Class Diagram', en: 'Class Diagram', topics: 'Cấu trúc lớp · Association/Aggregation/Composition', topicsEn: 'Class Structure · Association/Aggregation/Composition' },
      { vi: 'State Diagram', en: 'State Diagram', topics: 'State · Transition · Event · Action', topicsEn: 'State · Transition · Event · Action' }
    ]
  },
  {
    code: 'IS355',
    info: [[0, 15, 2361], [0, 15, 1899], [0, 13, 1979], [0, 12, 1839], [0, 15, 2256], [0, 14, 2812]],
    cover: 'assets/img/courses/IS355.svg',
    lucide: 'blocks',
    field: 'Blockchain & Fintech',
    fieldEn: 'Blockchain & Fintech',
    term: '2026-1',
    status: 'active',
    hue: 'violet',
    weeks: 6,
    path: 'courses/is355/index.html',
    project: 'courses/is355/project-lab.html',
    name: 'Công nghệ Blockchain',
    englishName: 'Blockchain Technology',
    category: 'Chuyên ngành',
    categoryEn: 'Specialization',
    desc: 'Nền tảng blockchain, hợp đồng thông minh và ứng dụng vào tài chính xanh, từ mật mã học đến DeFi thực tế.',
    descEn: 'Blockchain foundations, smart contracts and green-finance applications, from cryptography to real-world DeFi.',
    topics: ['Mật mã học & Vyper', 'ERC-20, ERC-721, NFT', 'DeFi & DApp'],
    topicsEn: ['Cryptography & Vyper', 'ERC-20, ERC-721, NFT', 'DeFi & DApps'],
    icon: '<rect x="3" y="7.5" width="6" height="5" rx="1.5"/><rect x="11" y="7.5" width="6" height="5" rx="1.5"/><path d="M9 10h2"/>',
    roadmap: [
      { vi: 'Tổng quan Tài chính Xanh & Cơ sở Blockchain', en: 'Green Finance & Blockchain Basics', topics: 'ESG · Tín chỉ Carbon · Mật mã học · Vyper cơ bản', topicsEn: 'ESG · Carbon Credits · Cryptography · Vyper Basics' },
      { vi: 'Bảo mật Danh tính & An toàn Dữ liệu Tài chính', en: 'Identity Security & Financial Data Safety', topics: 'CIA Model · Mã hóa · ZKP · Smart Contract ESG', topicsEn: 'CIA Model · Encryption · ZKP · ESG Smart Contract' },
      { vi: 'Số hóa Tài sản Xanh: ERC-20 & Carbon Credit', en: 'Tokenizing Green Assets: ERC-20 & Carbon Credits', topics: 'ERC-20 · Coin vs Token · GreenCarbonToken', topicsEn: 'ERC-20 · Coin vs Token · GreenCarbonToken' },
      { vi: 'Real-World Assets (RWA) & NFT Chuỗi Cung Ứng', en: 'Real-World Assets (RWA) & Supply-Chain NFTs', topics: 'ERC-721 · Metadata/IPFS · Greenwashing', topicsEn: 'ERC-721 · Metadata/IPFS · Greenwashing' },
      { vi: 'Tài chính Phi tập trung (DeFi) & Ngân hàng Xanh', en: 'Decentralized Finance (DeFi) & Green Banking', topics: 'Liquidity Pool · Thế chấp/Thanh lý · GreenLending', topicsEn: 'Liquidity Pool · Collateral/Liquidation · GreenLending' },
      { vi: 'AI, Phân tích Giao dịch & Tích hợp DApp', en: 'AI, Transaction Analytics & DApp Integration', topics: 'On-chain Analytics · AML · Bảo mật · DApp', topicsEn: 'On-chain Analytics · AML · Security · DApp' }
    ]
  },
  {
    code: 'IS210',
    info: [[38, 13, 3387], [7, 14, 3309], [30, 12, 2794], [24, 10, 2811], [22, 14, 3900], [12, 13, 3955]],
    cover: 'assets/img/courses/IS210.svg',
    lucide: 'server',
    field: 'Cơ sở dữ liệu',
    fieldEn: 'Databases',
    term: '2026-1',
    status: 'active',
    hue: 'sky',
    weeks: 6,
    path: 'courses/is210/index.html',
    name: 'Hệ quản trị cơ sở dữ liệu',
    englishName: 'Database Management Systems',
    category: 'Chuyên ngành',
    categoryEn: 'Specialization',
    desc: 'Quản trị và lập trình trên Oracle: Phân quyền, PL/SQL, trigger, giao tác và điều khiển đồng thời.',
    descEn: 'Administering and programming Oracle: privileges, PL/SQL, triggers, transactions and concurrency control.',
    topics: ['User, role, phân quyền', 'PL/SQL & trigger', 'Giao tác & deadlock'],
    topicsEn: ['Users, roles, privileges', 'PL/SQL & triggers', 'Transactions & deadlocks'],
    icon: '<rect x="3" y="4" width="14" height="4.5" rx="1"/><rect x="3" y="11.5" width="14" height="4.5" rx="1"/><circle cx="6.2" cy="6.25" r=".7" fill="currentColor" stroke="none"/><circle cx="6.2" cy="13.75" r=".7" fill="currentColor" stroke="none"/>',
    roadmap: [
      { vi: 'Cài đặt Oracle và truy vấn SQL', en: 'Oracle Setup & SQL Queries', topics: 'Oracle 21c · SQL Developer · Truy vấn', topicsEn: 'Oracle 21c · SQL Developer · Queries' },
      { vi: 'User, role và phân quyền', en: 'Users, Roles & Privileges', topics: 'PDB · Tablespace · GRANT · REVOKE', topicsEn: 'PDB · Tablespace · GRANT · REVOKE' },
      { vi: 'Lập trình PL/SQL cơ bản', en: 'PL/SQL Basics', topics: 'Block · Biến · LOOP · Exception', topicsEn: 'Blocks · Variables · LOOP · Exceptions' },
      { vi: 'Procedure, Package, Cursor và Trigger', en: 'Procedures, Packages, Cursors & Triggers', topics: 'IN/OUT · Cursor · Trigger · Package', topicsEn: 'IN/OUT · Cursor · Trigger · Package' },
      { vi: 'Giao tác và điều khiển đồng thời', en: 'Transactions & Concurrency Control', topics: 'COMMIT · Lock · Isolation · Deadlock', topicsEn: 'COMMIT · Lock · Isolation · Deadlock' },
      { vi: 'Báo cáo đồ án', en: 'Project Presentation', topics: 'Demo · Báo cáo · Vấn đáp', topicsEn: 'Demo · Report · Q&A' }
    ]
  },
  {
    code: 'IS336',
    info: [[11, 5, 1091], [15, 6, 958], [15, 6, 949], [17, 6, 1153], [16, 6, 1141], [0, 6, 1222]],
    codeEn: 'ACCT5123',
    cover: 'assets/img/courses/IS336.svg',
    coverEn: 'assets/img/courses/ACCT5123.svg',
    lucide: 'building-2',
    field: 'Hệ thống doanh nghiệp',
    fieldEn: 'Enterprise Systems',
    term: '2026-1',
    status: 'active',
    hue: 'teal',
    weeks: 6,
    path: 'courses/is336/index.html',
    name: 'Hoạch định nguồn lực doanh nghiệp',
    englishName: 'Enterprise Resource Planning',
    category: 'Chuyên ngành',
    categoryEn: 'Specialization',
    desc: 'Bốn quy trình lõi của doanh nghiệp trên Odoo 20: Bán hàng, mua hàng và kho, kế toán, phân tích quy trình cùng AI.',
    descEn: 'Four core business processes on Odoo 20: sales, purchasing and inventory, accounting, and process analysis with AI.',
    topics: ['Quy trình & BPMN', 'Odoo 20', 'Kiểm chứng AI'],
    topicsEn: ['Processes & BPMN', 'Odoo 20', 'Verifying AI'],
    icon: '<path d="M4 17V5.5l6-2.5 6 2.5V17"/><path d="M8 17v-4.5h4V17"/><path d="M7.5 7.5h1M11.5 7.5h1M7.5 10.5h1M11.5 10.5h1"/>',
    roadmap: [
      { vi: 'ERP, quy trình nghiệp vụ và AI', en: 'ERP, Business Processes & AI', topics: 'Bốn quy trình lõi · BPMN · Odoo 20', topicsEn: 'Core processes · BPMN · Odoo 20' },
      { vi: 'Dữ liệu gốc và chất lượng dữ liệu', en: 'Master Data & Data Quality', topics: 'Import · 6 chiều chất lượng · Làm sạch', topicsEn: 'Import · 6 quality dimensions · Cleaning' },
      { vi: 'Bán hàng: Lead-to-Order và Order-to-Cash', en: 'Lead-to-Order & Order-to-Cash', topics: 'CRM · KPI · Event log', topicsEn: 'CRM · KPIs · Event log' },
      { vi: 'Mua hàng và kho: Procure-to-Pay', en: 'Procure-to-Pay & Inventory', topics: 'Đối chiếu 3 bước · Min/max · Baseline', topicsEn: '3-way match · Min/max · Baseline' },
      { vi: 'Kế toán, công nợ và tiền: Record-to-Report', en: 'Record-to-Report', topics: 'Bút toán · Đối soát · Tích hợp AI', topicsEn: 'Entries · Reconciliation · AI integration' },
      { vi: 'Kiểm tra tổng thể và bảo vệ đồ án', en: 'Final Checks & Project Defense', topics: 'Gói bất ngờ · Rủi ro AI · Vấn đáp', topicsEn: 'Surprise pack · AI risks · Q&A' }
    ]
  },
  {
    code: 'IS208',
    info: [[12, 8, 1478], [12, 8, 1325], [13, 7, 1331], [14, 7, 1301], [14, 7, 1592], [0, 6, 896]],
    cover: 'assets/img/courses/IS208.svg',
    lucide: 'square-kanban',
    field: 'Quản lý dự án',
    fieldEn: 'Project Management',
    term: '2026-1',
    status: 'active',
    hue: 'slate',
    weeks: 6,
    path: 'courses/is208/index.html',
    name: 'Quản lý dự án công nghệ thông tin',
    englishName: 'IT Project Management',
    category: 'Chuyên ngành',
    categoryEn: 'Specialization',
    desc: 'Lập kế hoạch, theo dõi và gỡ sự cố cho một dự án công nghệ thông tin bằng MS Project, từ phạm vi đến đường găng và EVM.',
    descEn: 'Plan, track and rescue an IT project in MS Project, from scope to the critical path and earned value.',
    topics: ['Phạm vi & WBS', 'MS Project', 'Rủi ro & EVM'],
    topicsEn: ['Scope & WBS', 'MS Project', 'Risk & EVM'],
    icon: '<rect x="3.5" y="3.5" width="13" height="13" rx="2"/><path d="M6.3 10l1.8 1.8L11.7 8"/>',
    roadmap: [
      { vi: 'Khởi động dự án và MS Project', en: 'Project Kickoff & MS Project', topics: 'RASCI · SOW · Lịch làm việc', topicsEn: 'RASCI · SOW · Calendars' },
      { vi: 'Khảo sát, yêu cầu và phạm vi', en: 'Survey, Requirements & Scope', topics: 'Yêu cầu đo được · Giả định · Thay đổi', topicsEn: 'Testable requirements · Assumptions · Changes' },
      { vi: 'WBS, ước lượng và đường găng', en: 'WBS, Estimation & Critical Path', topics: 'WBS · PERT · Critical path', topicsEn: 'WBS · PERT · Critical path' },
      { vi: 'Tài nguyên, chi phí và theo dõi', en: 'Resources, Cost & Tracking', topics: 'Resource · Baseline · Tiến độ thật', topicsEn: 'Resources · Baseline · Actuals' },
      { vi: 'Cân bằng tài nguyên, rủi ro và EVM', en: 'Leveling, Risk & Earned Value', topics: 'Leveling · Sổ rủi ro · CPI, SPI', topicsEn: 'Leveling · Risk register · CPI, SPI' },
      { vi: 'Báo cáo đồ án', en: 'Project Report & Defense', topics: 'Trình bày · Mở file · Vấn đáp', topicsEn: 'Presentation · Live file · Q&A' }
    ]
  }
];
