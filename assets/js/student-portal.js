/*
 * Course student portal: progress (tien-do), find-a-group (tim-nhom) and
 * defense schedule (lich-bao-ve). One OTP sign-in (school email) gives a
 * 6h session token kept in localStorage; public parts work without it.
 */
(function () {
  var APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzl_MDfTRkxNExa--NscWG4HPI7ioAN0QImDGLDyk66UFuXaUo1Zrwi_qvwoIjrS5Vu/exec';
  var root = document.getElementById('portal');
  if (!root) return;
  var paperHash = root.dataset.portal === 'progress' && location.hash.indexOf('#paper=') === 0 ? location.hash : '';
  var PAGE = paperHash ? 'paper' : root.dataset.portal;
  var EN = document.documentElement.lang === 'en';
  // The course comes from <body data-course> or the folder: /courses/is201/... -> IS201.
  var COURSE = (function () {
    var d = document.body.getAttribute('data-course');
    var m = /\/courses\/([a-z]{2,4}\d{3}[a-z]?)\//i.exec(location.pathname);
    return String(d || (m ? m[1] : 'IS355')).toUpperCase();
  })();
  // Course settings arrive with the first answer that carries `course`.
  var CFG = { code: COURSE, maxMembers: COURSE === 'IS355' ? 6 : 5, contracts: COURSE === 'IS355', moodleUrl: COURSE === 'IS355' ? 'https://courses.uit.edu.vn/course/view.php?id=678' : '' };
  var SESSION_KEY = COURSE === 'IS355' ? 'is355:portal-session' : COURSE.toLowerCase() + ':portal-session';
  var PAPER = EN ? {
    title: 'Conference paper invitation',
    intro: 'Your group’s project has been selected to be developed into a paper for a scientific conference. Sign in with your student ID to read the final manuscript and the proposed conference. After the group has agreed, the group leader answers on behalf of the group.',
    invalid: 'This invitation is no longer active or belongs to another group. If you have just received a newer email, open the link in that email.',
    eyebrow: 'CONFERENCE PAPER', conference: 'Proposed conference', website: 'Conference website',
    state: { wait: 'Waiting for the leader', agreed: 'Agreed to submit', declined: 'Not submitting for now' },
    respondBy: 'Reply by', daysLeft: function (n) { return n <= 0 ? 'due today' : n + (n === 1 ? ' day' : ' days') + ' left'; }, overdue: 'past the reply date',
    steps: ['Invitation received', 'Read the manuscript', 'Leader answers', 'Submission to the conference'],
    stepNotes: { invited: 'Sent ', read: 'Downloaded by the group', readTodo: 'Download and read it in full', answerTodo: 'After the group agrees', next: 'Done by the practice supervisor' },
    note: 'Note from the practice supervisor',
    file: 'Final manuscript', fileHint: 'For your group only: please do not share it outside the group.', download: 'Download PDF', downloading: 'Downloading...',
    members: 'Group members', leader: 'Leader',
    terms: 'Commitments when agreeing to submit', termsHint: 'Tick each commitment after the group has discussed it.',
    pledge: 'I confirm that my group has read this version, agrees to all the commitments above, and authorizes the practice supervisor to submit it to this conference.',
    submit: 'Agree to submit the paper', declineOpen: 'Our group does not want to submit',
    declineTitle: 'Tell us why the group does not want to submit', declineHint: 'For example: The group needs more time, a member disagrees, the group wants a different conference... The whole group and the course email receive this answer.',
    declineSend: 'Send answer', cancel: 'Cancel', confirmDecline: 'Send this answer? The group leader can still agree later while the invitation is active.',
    pendingMember: function (n) { return 'The group leader' + (n ? ' (' + n + ')' : '') + ' answers on behalf of the group. After reading the manuscript, discuss it with your leader.'; },
    done: function (who, when) { return (who ? who + ' agreed' : 'The group agreed') + ' to submit on behalf of the group on ' + when + '.'; },
    doneNext: 'The practice supervisor will complete the submission and email the group the submission ID. Keep an eye on your school email for review results.',
    declined: function (who, when) { return (who || 'The group leader') + ' answered on ' + when + ' that the group does not want to submit for now.'; },
    declinedMore: 'If the group changes its mind while this invitation is active, the leader can still agree below.',
    reason: 'Reason', emailed: 'A confirmation email was sent to the whole group.', notEmailed: 'Saved, but the confirmation email could not be sent.',
    help: 'Questions? Reply to the invitation email or write to khalvd@uit.edu.vn.'
  } : {
    title: 'Lời mời nộp paper hội nghị',
    intro: 'Đồ án của nhóm được chọn để phát triển thành bài báo (paper) nộp hội nghị khoa học. Đăng nhập bằng MSSV để đọc bản paper cuối và thông tin hội nghị dự kiến. Sau khi cả nhóm thống nhất, trưởng nhóm phản hồi thay mặt nhóm.',
    invalid: 'Đường dẫn đã hết hiệu lực hoặc không thuộc nhóm của bạn. Nếu nhóm vừa nhận email mới hơn, hãy mở đường dẫn trong email đó.',
    eyebrow: 'PAPER HỘI NGHỊ', conference: 'Hội nghị dự kiến', website: 'Website hội nghị',
    state: { wait: 'Chờ trưởng nhóm phản hồi', agreed: 'Đã đồng ý nộp', declined: 'Chưa muốn nộp' },
    respondBy: 'Hạn phản hồi', daysLeft: function (n) { return n <= 0 ? 'Hết hạn trong hôm nay' : 'Còn ' + n + ' ngày'; }, overdue: 'Đã quá hạn phản hồi',
    steps: ['Nhận lời mời', 'Đọc bản paper', 'Trưởng nhóm phản hồi', 'Nộp hội nghị'],
    stepNotes: { invited: 'Gửi lúc ', read: 'Nhóm đã tải bản PDF', readTodo: 'Tải và đọc kỹ toàn bộ', answerTodo: 'Sau khi cả nhóm thống nhất', next: 'Người hướng dẫn thực hành thực hiện' },
    note: 'Lời nhắn của người hướng dẫn thực hành',
    file: 'Bản paper cuối', fileHint: 'Chỉ dùng trong nhóm, vui lòng không chia sẻ ra ngoài.', download: 'Tải PDF', downloading: 'Đang tải...',
    members: 'Thành viên nhóm', leader: 'Trưởng nhóm',
    terms: 'Cam kết khi đồng ý nộp', termsHint: 'Đánh dấu từng cam kết sau khi cả nhóm đã trao đổi.',
    pledge: 'Tôi xác nhận cả nhóm đã đọc phiên bản này, đồng ý với tất cả cam kết trên và đồng ý để người hướng dẫn thực hành nộp bài cho hội nghị này.',
    submit: 'Đồng ý nộp paper', declineOpen: 'Nhóm chưa muốn nộp',
    declineTitle: 'Cho biết lý do nhóm chưa muốn nộp', declineHint: 'Ví dụ: Nhóm cần thêm thời gian, có thành viên chưa đồng ý, nhóm muốn chọn hội nghị khác... Cả nhóm và email môn học sẽ nhận phản hồi này.',
    declineSend: 'Gửi phản hồi', cancel: 'Hủy', confirmDecline: 'Gửi phản hồi này? Trưởng nhóm vẫn có thể đồng ý sau đó khi lời mời còn hiệu lực.',
    pendingMember: function (n) { return 'Trưởng nhóm' + (n ? ' (' + n + ')' : '') + ' phản hồi thay mặt cả nhóm. Sau khi đọc bản paper, hãy trao đổi với trưởng nhóm.'; },
    done: function (who, when) { return (who ? who + ' đã' : 'Nhóm đã') + ' đồng ý nộp thay mặt nhóm lúc ' + when + '.'; },
    doneNext: 'Người hướng dẫn thực hành sẽ hoàn tất thủ tục nộp bài và gửi mã bài (submission ID) qua email. Nhóm theo dõi email trường để nhận kết quả phản biện.',
    declined: function (who, when) { return (who || 'Trưởng nhóm') + ' đã phản hồi lúc ' + when + ': Nhóm chưa muốn nộp paper.'; },
    declinedMore: 'Nếu nhóm đổi ý khi lời mời còn hiệu lực, trưởng nhóm vẫn có thể đồng ý ở bên dưới.',
    reason: 'Lý do', emailed: 'Email xác nhận đã gửi tới cả nhóm.', notEmailed: 'Đã lưu phản hồi, nhưng chưa gửi được email xác nhận.',
    help: 'Có thắc mắc? Trả lời email mời hoặc gửi tới khalvd@uit.edu.vn.'
  };
  var TRACKS = COURSE === 'IS355' ? { A: 'A - Green Finance', B: 'B - DeFi & Banking', C: 'C - Analytics & AML', D: 'D - RWA & Tokenization', E: 'E - AI + Blockchain' } : {};
  function applyCourse(c) {
    if (!c || c.code !== COURSE) return;
    CFG = c;
    TRACKS = {};
    (c.tracks || []).forEach(function (t) { TRACKS[t.id] = t.id + ' - ' + t.label; });
    if (!c.contracts) { T.fnDapp = EN ? 'Demo link' : 'Link demo'; T.links.demo = 'Demo'; T.demo = EN ? 'Demo link (video / deployed app)' : 'Link demo (video / sản phẩm đã deploy)'; }
    if (c.code !== 'IS355') {
      T.fnMoodleHint = EN ? 'Submit your report on Moodle ↗' : 'Nộp báo cáo trên Moodle ↗';
      T.fnGithubHint = EN ? 'Public repo with a README at the root: setup, configuration, how to run, demo.' : 'Repo công khai, có README ở thư mục gốc: Cài đặt, cấu hình, cách chạy, demo.';
    }
  }

  var T = EN ? {
    signInTitle: 'Sign in with your student ID',
    signInHint: 'We send a 6-digit code to your school email (studentID@gm.uit.edu.vn). The session lasts 6 hours on this browser.',
    sid: 'Student ID', otp: 'OTP code', sendOtp: 'Send OTP', verify: 'Sign in', sending: 'Sending...', checking: 'Checking...',
    otpSent: 'Code sent to ', notOnRoster: 'Not on the ' + COURSE + ' class list', resend: function (s) { return 'Resend in ' + s + 's'; },
    hello: 'Signed in as', signOut: 'Sign out', group: 'Group', noGroup: 'You are not in a registered group yet.',
    loading: 'Loading...', netErr: 'Could not reach the server. If your internet works, try turning off your ad-blocker or use a private window.',
    review: { pending: 'Pending review', resubmitted: 'Re-review pending', revise: 'Needs revision', approved: 'Approved', rejected: 'Not approved' },
    // progress
    pgNeedGroup: 'Register your group first, then come back to submit progress.', register: 'Register a topic',
    deadline: 'Deadline', lastSub: 'Last submitted', notYet: 'Not submitted yet', github: 'GitHub repository', contracts: 'Smart contract address(es) on Sepolia',
    contractsHint: 'One per line or comma-separated, e.g. 0xAbC...', demo: 'Demo link (video / deployed DApp)', docs: 'Report / slides link', note: 'Note',
    submit: 'Submit', submitted: 'Submitted. Automatic check results are below.', resubmitHint: 'Submitting again replaces this milestone\'s links.',
    deployed: 'Deployed on Sepolia', notDeployed: 'No contract at this address on Sepolia', verified: 'Source verified', unverifiedSrc: 'Source not verified on Etherscan',
    txs: 'transactions', wallets: 'wallets', commits: 'commits', lastCommit: 'last commit', checkedAt: 'Checked',
    // find group
    fgBoard: 'Looking for a group', fgTeams: 'Groups looking for members', fgPeople: 'Students looking for a group', fgPost: 'Your post',
    fgPostHint: 'Your name, class, school email and what you write here are shown publicly on this page. Your post disappears automatically once you join a group (or your group is full).',
    fgTracks: 'Topics you are interested in', fgSkills: 'Your skills', fgNeeded: 'How many more members do you need?', fgNote: 'A few lines about you / your group',
    fgSave: 'Save post', fgRemove: 'Remove my post', fgSaved: 'Post saved.', fgRemoved: 'Post removed.', fgEmpty: 'No posts yet.',
    fgUngrouped: function (n) { return n + ' students on the class list have no group yet.'; }, fgContact: 'Contact', fgNeeds: function (n, m) { return 'Needs ' + n + ' more (' + m + '/' + (CFG.maxMembers || 6) + ' members)'; },
    fgMatch: 'Good match', fgFilter: 'All topics', fgSearch: 'Search name, skill, note...', fgSignInToPost: 'Sign in to post or update your own listing.',
    // defense
    dfClosed: 'Check the schedule below for your group’s assigned time.', dfOpenHint: 'Groups with an approved topic can book or move their own slot while booking is open.',
    dfAssigned: 'This slot was assigned to your group. Reply to the course email if you need to change it.', dfPrep: 'Preparation (5 min)', dfPresent: 'Presentation (10 min)',
    dfNotApproved: 'Your topic is not approved yet, so you cannot book a slot.', dfBook: 'Choose this slot', dfYours: 'Your group', dfFree: 'Available', dfTaken: 'Taken',
    dfBooked: 'Booked. A confirmation email was sent to your group.', dfEmpty: 'The defense schedule has not been published yet.', dfMine: 'Your defense slot:',
    // final submission
    fnTag: 'Final submission', fnNotApproved: 'Only groups with an approved topic can submit the final project.',
    fnOpen: function (d) { return 'You can resubmit until the deadline' + (d ? ' (' + d + ')' : '') + '; the latest submission is graded. After the deadline the form locks.'; },
    fnLocked: function (d) { return 'The deadline (' + d + ') has passed, so the final submission is locked.'; },
    fnLateOpen: 'The deadline has passed but your group has been allowed to submit late. Anything you submit now is recorded as a late submission.',
    fnLate: 'Late', fnReport: 'Project report (PDF)', fnSlides: 'Presentation slides', fnVideo: 'Presentation video', fnDapp: 'Deployed DApp link',
    fnVideoHint: 'Use the same Google Drive video link as in the PDF report you submit on Moodle.',
    fnMoodleHint: 'Submit the PDF report and its LaTeX source files on Moodle ↗',
    fnSupplemental: 'Moodle is the official submission channel. You can also share your project links using the optional form below.',
    fnOptional: 'optional', fnLinkHint: 'Google Drive / OneDrive links must be shared as "Anyone with the link", or the check below fails.',
    fnGithubHint: 'Public repo with a README at the root: setup, configuration, deploy, running the DApp and the AI part, demo.',
    fnContrib: 'Member contributions', fnContribHint: 'Percentages must add up to 100%. Write the main tasks each member did.',
    fnPct: '%', fnTasks: 'Main tasks', fnTotal: 'Total', fnPledge: 'Our group confirms this is our own work. We did not copy another group\'s work, and every source, library or code sample we used is cited in the report.',
    fnNote: 'Note', fnSubmit: 'Share project links', fnSubmitted: 'Links saved. A confirmation email was sent to the whole group.', fnSubmittedNoMail: 'Links saved, but the confirmation email could not be sent.',
    readme: 'README', readmeOk: 'found', links: { report: 'Report', slides: 'Slides', video: 'Video', demo: 'DApp' }, linkOk: 'opens without signing in',
    // handed-in project files (from Moodle)
    ckTitle: 'Project files your group has handed in',
    ckHint: 'Recorded from your group\'s Moodle submissions. It is updated in batches, so it can lag behind Moodle by a few days. If a file you handed in is missing here, check its status on Moodle first.',
    ckCount: function (a, b) { return a + '/' + b + ' files recorded'; }, ckFile: 'File', ckWeek: 'Week',
    ckDone: 'Handed in', ckNotYet: 'Not recorded yet', ckReviewed: 'Comments emailed', ckRounds: 'Progress feedback emailed to your group',
    ckEmpty: 'No files recorded yet.', ckAtt: 'Review PDFs (read and use them to improve the project before the final report):',
    ckAttFinal: 'Final report feedback',
    ckAttFinalNote: 'Read the feedback and use it to improve your project for the presentation on 18 December 2026. Each group has 15 minutes (5 minutes to prepare and 10 minutes to present). You may present in Vietnamese or English. Slides must be in English, with a maximum of 12 slides including one title slide.',
    ckAttNote: 'This is the suggested direction for turning the project into a paper for a Scopus-indexed conference (online or in Vietnam). These files are for reference: Pick what fits and apply it to your project. Finish the final version, submit and present it in week 6 (due before 14/12/2026); review and signed confirmation on 18/12/2026 in the classroom.'
  } : {
    signInTitle: 'Đăng nhập bằng MSSV',
    signInHint: 'Hệ thống gửi mã 6 số tới email trường (MSSV@gm.uit.edu.vn). Phiên đăng nhập giữ 6 giờ trên trình duyệt này.',
    sid: 'MSSV', otp: 'Mã OTP', sendOtp: 'Gửi mã OTP', verify: 'Đăng nhập', sending: 'Đang gửi...', checking: 'Đang kiểm tra...',
    otpSent: 'Đã gửi mã tới ', notOnRoster: 'Không có trong danh sách lớp ' + COURSE, resend: function (s) { return 'Gửi lại sau ' + s + 's'; },
    hello: 'Đang đăng nhập:', signOut: 'Đăng xuất', group: 'Nhóm', noGroup: 'Bạn chưa thuộc nhóm nào đã đăng ký.',
    loading: 'Đang tải...', netErr: 'Không thể kết nối máy chủ. Nếu mạng vẫn bình thường, thử tắt trình chặn quảng cáo (ad-blocker) hoặc mở bằng cửa sổ ẩn danh.',
    review: { pending: 'Chờ duyệt', resubmitted: 'Chờ duyệt lại', revise: 'Cần chỉnh sửa', approved: 'Đã duyệt', rejected: 'Không duyệt' },
    pgNeedGroup: 'Nhóm cần đăng ký đề tài trước, sau đó quay lại đây để nộp tiến độ.', register: 'Đăng ký đề tài',
    deadline: 'Hạn', lastSub: 'Nộp gần nhất', notYet: 'Chưa nộp', github: 'Repo GitHub', contracts: 'Địa chỉ smart contract trên Sepolia',
    contractsHint: 'Mỗi địa chỉ một dòng hoặc cách nhau bằng dấu phẩy, ví dụ 0xAbC...', demo: 'Link demo (video / DApp đã deploy)', docs: 'Link báo cáo / slide', note: 'Ghi chú thêm',
    submit: 'Nộp', submitted: 'Đã nộp. Kết quả kiểm tra tự động ở bên dưới.', resubmitHint: 'Nộp lại sẽ thay các link của mốc này.',
    deployed: 'Đã deploy trên Sepolia', notDeployed: 'Không có contract ở địa chỉ này trên Sepolia', verified: 'Đã verify source', unverifiedSrc: 'Chưa verify source trên Etherscan',
    txs: 'giao dịch', wallets: 'ví', commits: 'commit', lastCommit: 'commit gần nhất', checkedAt: 'Kiểm tra lúc',
    fgBoard: 'Tìm nhóm', fgTeams: 'Nhóm đang tìm thêm thành viên', fgPeople: 'Sinh viên đang tìm nhóm', fgPost: 'Tin của bạn',
    fgPostHint: 'Họ tên, lớp, email trường và nội dung bạn viết sẽ hiện công khai trên trang này. Tin tự ẩn khi bạn đã vào nhóm (hoặc nhóm đã đủ người).',
    fgTracks: 'Chủ đề quan tâm', fgSkills: 'Kỹ năng của bạn', fgNeeded: 'Nhóm cần thêm mấy người?', fgNote: 'Vài dòng giới thiệu bạn / nhóm',
    fgSave: 'Lưu tin', fgRemove: 'Gỡ tin', fgSaved: 'Đã lưu tin.', fgRemoved: 'Đã gỡ tin.', fgEmpty: 'Chưa có tin nào.',
    fgUngrouped: function (n) { return 'Còn ' + n + ' sinh viên trong danh sách lớp chưa có nhóm.'; }, fgContact: 'Liên hệ', fgNeeds: function (n, m) { return 'Cần thêm ' + n + ' người (' + m + '/' + (CFG.maxMembers || 6) + ' thành viên)'; },
    fgMatch: 'Phù hợp với bạn', fgFilter: 'Mọi chủ đề', fgSearch: 'Tìm tên, kỹ năng, ghi chú...', fgSignInToPost: 'Đăng nhập để đăng hoặc sửa tin của bạn.',
    dfClosed: 'Xem giờ báo cáo được phân công cho nhóm trong lịch bên dưới.', dfOpenHint: 'Nhóm có đề tài đã duyệt có thể tự chọn hoặc đổi lịch khi đăng ký đang mở.',
    dfAssigned: 'Khung giờ này đã được phân công sẵn. Trả lời email môn học nếu nhóm cần đổi lịch.', dfPrep: 'Chuẩn bị (5 phút)', dfPresent: 'Trình bày (10 phút)',
    dfNotApproved: 'Đề tài của nhóm chưa được duyệt nên chưa chọn lịch được.', dfBook: 'Chọn khung này', dfYours: 'Nhóm bạn', dfFree: 'Còn trống', dfTaken: 'Đã có nhóm',
    dfBooked: 'Đã chọn lịch. Email xác nhận đã gửi tới cả nhóm.', dfEmpty: 'Lịch bảo vệ chưa được công bố.', dfMine: 'Lịch bảo vệ của nhóm:',
    fnTag: 'Nộp bài cuối kỳ', fnNotApproved: 'Chỉ nhóm có đề tài đã được duyệt mới nộp được bài cuối kỳ.',
    fnOpen: function (d) { return 'Nhóm nộp lại được đến hết hạn' + (d ? ' (' + d + ')' : '') + ', bản nộp mới nhất được dùng để chấm điểm. Sau hạn, form sẽ khóa.'; },
    fnLocked: function (d) { return 'Đã hết hạn nộp đồ án (' + d + '), form đã khóa.'; },
    fnLateOpen: 'Đã quá hạn nhưng nhóm được mở lại để nộp trễ. Bài nộp từ bây giờ sẽ được ghi nhận là nộp trễ.',
    fnLate: 'Nộp trễ', fnReport: 'Báo cáo đồ án (PDF)', fnSlides: 'Slide thuyết trình', fnVideo: 'Video báo cáo', fnDapp: 'Link DApp đã deploy',
    fnVideoHint: 'Dùng cùng đường dẫn Google Drive đã chèn trong báo cáo PDF nộp trên Moodle.',
    fnMoodleHint: 'Nộp báo cáo PDF kèm mã nguồn LaTeX trên Moodle ↗',
    fnSupplemental: 'Moodle là nơi nộp bài chính. Nhóm có thể dùng biểu mẫu bên dưới để gửi thêm các đường dẫn đồ án.',
    fnOptional: 'không bắt buộc', fnLinkHint: 'Link Google Drive / OneDrive phải chia sẻ ở chế độ "Bất kỳ ai có đường liên kết", nếu không phần kiểm tra bên dưới sẽ báo lỗi.',
    fnGithubHint: 'Repo công khai, có README ở thư mục gốc: Cài đặt, cấu hình, deploy, chạy DApp, chạy AI, demo.',
    fnContrib: 'Đóng góp của thành viên', fnContribHint: 'Tổng tỉ lệ phải bằng 100%. Ghi các công việc chính mỗi thành viên đã làm.',
    fnPct: '%', fnTasks: 'Công việc chính', fnTotal: 'Tổng', fnPledge: 'Nhóm cam kết sản phẩm nộp là bài làm của nhóm, không sao chép bài làm của nhóm khác; mọi tài liệu, thư viện và mã nguồn tham khảo đều được trích dẫn trong báo cáo.',
    fnNote: 'Ghi chú thêm', fnSubmit: 'Gửi link đồ án', fnSubmitted: 'Đã lưu link. Email xác nhận đã gửi tới cả nhóm.', fnSubmittedNoMail: 'Đã lưu link. Hệ thống chưa gửi được email xác nhận.',
    readme: 'README', readmeOk: 'Có', links: { report: 'Báo cáo', slides: 'Slide', video: 'Video', demo: 'DApp' }, linkOk: 'Mở được không cần đăng nhập',
    ckTitle: 'File đồ án nhóm đã nộp',
    ckHint: 'Ghi nhận từ các bài nộp trên Moodle của nhóm. Dữ liệu được cập nhật theo đợt nên có thể chậm hơn Moodle vài ngày. Nếu thấy thiếu file đã nộp, kiểm tra lại trạng thái bài nộp trên Moodle trước.',
    ckCount: function (a, b) { return 'Đã ghi nhận ' + a + '/' + b + ' file'; }, ckFile: 'File', ckWeek: 'Tuần',
    ckDone: 'Đã nộp', ckNotYet: 'Chưa ghi nhận', ckReviewed: 'Đã gửi nhận xét qua email', ckRounds: 'Góp ý tiến độ đã gửi qua email cho nhóm',
    ckEmpty: 'Chưa có file nào được ghi nhận.', ckAtt: 'Tài liệu nhận xét (đọc để cải tiến đề tài trước khi nộp báo cáo cuối kỳ):',
    ckAttFinal: 'Nhận xét báo cáo cuối kỳ',
    ckAttFinalNote: 'Nhóm đọc kỹ nhận xét và cố gắng hoàn thiện đồ án cho buổi báo cáo ngày 18/12/2026. Mỗi nhóm có 15 phút (5 phút chuẩn bị, 10 phút báo cáo). Nhóm có thể trình bày bằng tiếng Việt hoặc tiếng Anh. Slide viết bằng tiếng Anh, tối đa 12 slide, đã bao gồm 1 slide trang bìa.',
    ckAttNote: 'Đây là hướng phát triển đồ án thành một bài báo (paper) để nộp hội nghị thuộc Scopus, báo cáo online hoặc trong nước. Nội dung chỉ mang tính chất tham khảo, nhóm chọn lọc và áp dụng cho đề tài của mình. Hoàn thiện bản final, nộp và báo cáo vào tuần 6 (hạn nộp trước 14/12/2026); phản biện và ký tên xác nhận đồ án môn học ngày 18/12/2026 tại phòng học.'
  };

  var authEl = document.getElementById('pt-auth');
  var mainEl = document.getElementById('pt-main');
  var session = null, me = null, board = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(iso, opts) {
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString(EN ? 'en-GB' : 'vi-VN', opts || { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  function post(data) {
    data.course = COURSE;
    return fetch(APPS_SCRIPT_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data), redirect: 'follow', cache: 'no-store'
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (r && r.course) applyCourse(r.course);
      return r;
    });
  }
  function msg(el, text, ok) {
    el.textContent = text || '';
    el.className = 'pt-msg' + (text ? (ok ? ' ok' : ' bad') : '');
  }

  /* ---------- Session ---------- */

  function loadSession() {
    try {
      var s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (s && s.exp > Date.now()) return s;
    } catch (e) { /* ignore */ }
    return null;
  }
  function saveSession(s) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ } }
  function clearSession() { session = null; me = null; try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ } }

  function renderLogin() {
    authEl.innerHTML =
      '<section class="reg-card pt-login"><div class="reg-card-head"><h2>' + T.signInTitle + '</h2></div>' +
      '<p class="reg-card-hint">' + T.signInHint + '</p>' +
      '<div class="pt-login-row">' +
      '<label class="reg-field"><span>' + T.sid + '</span><input type="text" id="pt-sid" inputmode="numeric" maxlength="8" placeholder="23520000" autocomplete="username"><small class="reg-member-status" id="pt-name"></small></label>' +
      '<button type="button" class="outline-button" id="pt-send">' + T.sendOtp + '</button>' +
      '<label class="reg-field"><span>' + T.otp + '</span><input type="text" id="pt-otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••" class="reg-otp-input"></label>' +
      '<button type="button" class="primary-button" id="pt-verify">' + T.verify + ' <span>›</span></button>' +
      '</div><p class="pt-msg" id="pt-login-msg"></p></section>';
    var sidEl = document.getElementById('pt-sid'), nameEl = document.getElementById('pt-name');
    var sendBtn = document.getElementById('pt-send'), lm = document.getElementById('pt-login-msg');
    sidEl.addEventListener('input', function () {
      sidEl.value = sidEl.value.replace(/\D/g, '').slice(0, 8);
      nameEl.textContent = '';
      nameEl.className = 'reg-member-status';
      if (sidEl.value.length !== 8) return;
      var id = sidEl.value;
      post({ action: 'lookupStudents', ids: [id] }).then(function (r) {
        if (sidEl.value !== id) return;
        var s = r && r.students && r.students[id];
        nameEl.textContent = s ? s.fullName + ' · ' + s['class'] : T.notOnRoster;
        nameEl.className = 'reg-member-status ' + (s ? 'is-ok' : 'is-bad');
      }).catch(function () {});
    });
    var timer;
    sendBtn.addEventListener('click', function () {
      if (!/^\d{8}$/.test(sidEl.value)) { msg(lm, T.sid + '?', false); return; }
      sendBtn.disabled = true;
      sendBtn.textContent = T.sending;
      post({ action: 'requestOtp', studentId: sidEl.value, purpose: 'portal' }).then(function (r) {
        if (!r.ok) { msg(lm, r.message, false); sendBtn.disabled = false; sendBtn.textContent = T.sendOtp; return; }
        msg(lm, T.otpSent + sidEl.value + '@gm.uit.edu.vn', true);
        document.getElementById('pt-otp').focus();
        var left = 60;
        clearInterval(timer);
        timer = setInterval(function () {
          left--;
          sendBtn.textContent = left > 0 ? T.resend(left) : T.sendOtp;
          if (left <= 0) { clearInterval(timer); sendBtn.disabled = false; }
        }, 1000);
      }).catch(function () { msg(lm, T.netErr, false); sendBtn.disabled = false; sendBtn.textContent = T.sendOtp; });
    });
    document.getElementById('pt-otp').addEventListener('input', function (e) { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
    document.getElementById('pt-verify').addEventListener('click', function () {
      var otp = document.getElementById('pt-otp').value;
      var btn = this;
      btn.disabled = true;
      btn.textContent = T.checking;
      post({ action: 'verifyOtp', studentId: sidEl.value, otp: otp }).then(function (r) {
        if (!r.ok) { msg(lm, r.message, false); return; }
        session = { token: r.token, exp: Date.now() + (r.expiresIn - 60) * 1000 };
        saveSession(session);
        loadMe();
      }).catch(function () { msg(lm, T.netErr, false); })
        .finally(function () { btn.disabled = false; btn.innerHTML = T.verify + ' <span>›</span>'; });
    });
  }

  function renderUserBar() {
    var s = me.student, g = me.group;
    authEl.innerHTML = '<div class="pt-userbar"><div><span class="pt-muted">' + T.hello + '</span> <b>' + esc(s.fullName) + '</b> · ' + esc(s.studentId) + ' · ' + esc(s['class']) +
      (g ? '<br><span class="pt-muted">' + T.group + ':</span> <b>' + esc(g.groupName) + '</b> <code>' + esc(g.groupCode) + '</code> <span class="tl-review tl-review-' + esc(g.reviewStatus) + '">' + esc(T.review[g.reviewStatus] || '') + '</span>' : '<br><span class="pt-muted">' + T.noGroup + '</span>') +
      '</div><button type="button" class="outline-button" id="pt-logout">' + T.signOut + '</button></div>';
    document.getElementById('pt-logout').addEventListener('click', function () { clearSession(); boot(); });
  }

  function loadMe() {
    authEl.innerHTML = '<div class="pt-userbar"><span class="pt-muted">' + T.loading + '</span></div>';
    if (PAGE === 'paper') {
      return postPaper('paperState').then(function (r) {
        if (r.code === 'session') { clearSession(); boot(); return; }
        if (!r.ok) {
          // Keep the session so a student can sign out and switch accounts.
          authEl.innerHTML = '<div class="pt-userbar"><span role="status">' + esc(r.code === 'invitation' ? PAPER.invalid : r.message) + '</span>' +
            '<button type="button" class="outline-button" id="pt-logout">' + T.signOut + '</button></div>';
          document.getElementById('pt-logout').addEventListener('click', function () { clearSession(); boot(); });
          return;
        }
        me = r;
        renderUserBar();
        renderPaper();
      }).catch(function () { authEl.innerHTML = '<div class="inline-warning">' + T.netErr + '</div>'; });
    }
    return post({ action: 'portalState', token: session.token }).then(function (r) {
      if (!r.ok) { clearSession(); renderLogin(); if (PAGE !== 'progress') renderPage(); return; }
      me = r;
      renderUserBar();
      renderPage();
    }).catch(function () { authEl.innerHTML = '<div class="inline-warning">' + T.netErr + '</div>'; });
  }

  /* ---------- Conference paper invitation ---------- */

  function postPaper(action, payload) {
    return post(Object.assign({ action: action, token: session.token, invite: paperHash.slice('#paper='.length) }, payload));
  }

  function renderPaper() {
    if (!me) { mainEl.innerHTML = ''; return; }
    var p = me.paper;
    var g = me.group || { members: [] };
    var terms = p.terms[EN ? 'en' : 'vi'];
    var leader = (g.members || []).filter(function (m) { return m.leader; })[0];
    var stateKey = p.consentAt ? 'agreed' : p.declinedAt ? 'declined' : 'wait';
    var stateCls = { agreed: 'approved', declined: 'revise', wait: 'pending' }[stateKey];
    var dateOnly = { day: '2-digit', month: '2-digit', year: 'numeric' };

    var deadline = '';
    if (p.respondBy && !p.consentAt) {
      var left = Math.ceil((new Date(p.respondBy).getTime() - Date.now()) / 86400000);
      var past = new Date(p.respondBy).getTime() < Date.now();
      deadline = '<div class="pp-deadline' + (past ? ' is-past' : left <= 2 ? ' is-soon' : '') + '">' + PAPER.respondBy + ': <b>' + esc(fmt(p.respondBy)) + '</b> · ' +
        (past ? PAPER.overdue : PAPER.daysLeft(left - 1)) + '</div>';
    }

    var answered = p.consentAt || p.declinedAt;
    var steps = [
      ['done', PAPER.steps[0], p.sentAt ? PAPER.stepNotes.invited + fmt(p.sentAt, dateOnly) : ''],
      [p.downloadedAt ? 'done' : 'now', PAPER.steps[1], p.downloadedAt ? PAPER.stepNotes.read : PAPER.stepNotes.readTodo],
      [p.consentAt ? 'done' : p.declinedAt ? 'bad' : p.downloadedAt ? 'now' : '', PAPER.steps[2], answered ? fmt(p.consentAt || p.declinedAt, dateOnly) : PAPER.stepNotes.answerTodo],
      [p.consentAt ? 'now' : '', PAPER.steps[3], PAPER.stepNotes.next]
    ];

    var html =
      '<section class="reg-card pp-hero">' +
      '<div class="pp-hero-top"><span class="pp-eyebrow">' + PAPER.eyebrow + (g.groupName ? ' · ' + esc(g.groupName) : '') + '</span>' +
      '<span class="tl-review tl-review-' + stateCls + '">' + PAPER.state[stateKey] + '</span></div>' +
      '<h2 class="pp-title">' + esc(p.title || g.title || '') + '</h2>' +
      '<div class="pp-conf"><span class="pt-muted">' + PAPER.conference + '</span><b>' + esc(p.conference) + '</b>' +
      '<a href="' + esc(p.website) + '" target="_blank" rel="noopener noreferrer">' + PAPER.website + ' ↗</a></div>' +
      deadline +
      '<ol class="pp-steps">' + steps.map(function (s) {
        return '<li class="' + s[0] + '"><b>' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></li>';
      }).join('') + '</ol></section>';

    if (p.message) {
      html += '<section class="pp-note"><b>' + PAPER.note + '</b><p>' + esc(p.message) + '</p></section>';
    }

    html += '<div class="pp-grid">' +
      '<section class="reg-card pp-file"><div class="pp-file-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/></svg><span>PDF</span></div>' +
      '<div class="pp-file-body"><span class="pt-muted pt-small">' + PAPER.file + '</span><b>' + esc(p.name) + '</b>' +
      '<span class="pt-muted pt-small">' + (p.size ? (p.size / 1048576).toFixed(1) + ' MB · ' : '') + esc(fmt(p.createdAt, dateOnly)) + '</span>' +
      '<button type="button" class="primary-button" id="pt-paper-download">' + PAPER.download + ' <span>↓</span></button>' +
      '<small class="pt-muted">' + PAPER.fileHint + '</small></div></section>' +
      '<section class="reg-card pp-members"><span class="pt-muted pt-small">' + PAPER.members + '</span><ul>' +
      (g.members || []).map(function (m) {
        return '<li><span class="pp-avatar">' + esc(String(m.fullName || '?').trim().split(/\s+/).pop().charAt(0)) + '</span><span>' + esc(m.fullName) +
          (m.leader ? ' <em class="pp-leader">' + PAPER.leader + '</em>' : '') + '<small>' + esc(m['class']) + '</small></span></li>';
      }).join('') + '</ul></section></div>';

    html += '<section class="reg-card pp-terms"><div class="reg-card-head"><h2>' + PAPER.terms + '</h2></div>';
    if (p.consentAt) {
      html += '<div class="pp-result ok"><b>✓ ' + esc(PAPER.done(p.consentByName, fmt(p.consentAt))) + '</b><p>' + PAPER.doneNext + '</p></div>' +
        '<ol class="pp-term-list">' + terms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>';
    } else {
      if (p.declinedAt) {
        html += '<div class="pp-result warn"><b>' + esc(PAPER.declined(p.declineByName, fmt(p.declinedAt))) + '</b>' +
          (p.declineReason ? '<p><span class="pt-muted">' + PAPER.reason + ':</span> ' + esc(p.declineReason) + '</p>' : '') +
          (me.canConsent ? '<p>' + PAPER.declinedMore + '</p>' : '') + '</div>';
      }
      if (me.canConsent) {
        html += '<p class="reg-card-hint">' + PAPER.termsHint + '</p><form id="pt-paper-consent">' +
          terms.map(function (t, i) {
            return '<label class="pt-pledge pp-term"><input type="checkbox" data-term="' + i + '"> <span><b>' + (i + 1) + '.</b> ' + esc(t) + '</span></label>';
          }).join('') +
          '<label class="pt-pledge pp-final"><input type="checkbox" data-term="final"> <span>' + PAPER.pledge + '</span></label>' +
          '<div class="reg-actions pp-actions"><button type="submit" class="primary-button" id="pt-paper-agree" disabled>' + PAPER.submit + ' <span>›</span></button>' +
          (p.declinedAt ? '' : '<button type="button" class="outline-button" id="pt-paper-decline-open">' + PAPER.declineOpen + '</button>') + '</div></form>' +
          '<form id="pt-paper-decline" class="pp-decline" hidden><label class="reg-field"><span>' + PAPER.declineTitle + '</span>' +
          '<textarea id="pt-paper-reason" rows="3" maxlength="1000" required></textarea><small class="pt-muted">' + PAPER.declineHint + '</small></label>' +
          '<div class="reg-actions pp-actions"><button type="submit" class="outline-button">' + PAPER.declineSend + '</button>' +
          '<button type="button" class="link-copy" id="pt-paper-decline-cancel">' + PAPER.cancel + '</button></div></form>';
      } else {
        html += '<ol class="pp-term-list">' + terms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
          '<p class="pp-wait">' + esc(PAPER.pendingMember(leader ? leader.fullName : '')) + '</p>';
      }
    }
    html += '<p class="pt-msg" role="status" id="pt-paper-message"></p><p class="pt-muted pt-small pp-help">' + PAPER.help + '</p></section>';
    mainEl.innerHTML = html;

    var status = document.getElementById('pt-paper-message');
    var download = document.getElementById('pt-paper-download');
    var form = document.getElementById('pt-paper-consent');
    var declineForm = document.getElementById('pt-paper-decline');

    async function act(button, action, payload, success) {
      var token = session.token;
      var label = button.innerHTML;
      button.disabled = true;
      if (action === 'downloadPaper') button.textContent = PAPER.downloading;
      msg(status, T.loading, true);
      try {
        var r = await postPaper(action, payload);
        if (!session || session.token !== token) return;
        if (r.code === 'session') { clearSession(); boot(); return; }
        if (r.code === 'invitation') { me = null; renderPaper(); loadMe(); return; }
        if (!r.ok) { msg(status, r.message, false); return; }
        msg(status, '', true);
        success(r);
      } catch (e) { msg(status, T.netErr, false); }
      finally { button.disabled = false; button.innerHTML = label; }
    }

    download.addEventListener('click', function () {
      act(download, 'downloadPaper', {}, function (r) {
        savePdf(r.dataBase64, r.name);
        if (!p.downloadedAt) { p.downloadedAt = new Date().toISOString(); renderPaper(); }
      });
    });
    if (form) {
      var boxes = form.querySelectorAll('input[type=checkbox]');
      var agree = document.getElementById('pt-paper-agree');
      form.addEventListener('change', function () {
        agree.disabled = Array.prototype.some.call(boxes, function (b) { return !b.checked; });
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (agree.disabled) return;
        act(agree, 'consentToPaper', { agreed: true }, function (r) {
          p.consentAt = r.consentAt;
          p.consentByName = r.consentByName;
          p.declinedAt = '';
          renderPaper();
          msg(document.getElementById('pt-paper-message'), r.emailed === false ? PAPER.notEmailed : PAPER.emailed, r.emailed !== false);
        });
      });
      var openDecline = document.getElementById('pt-paper-decline-open');
      if (openDecline) openDecline.addEventListener('click', function () {
        declineForm.hidden = false;
        openDecline.hidden = true;
        document.getElementById('pt-paper-reason').focus();
      });
      document.getElementById('pt-paper-decline-cancel').addEventListener('click', function () {
        declineForm.hidden = true;
        if (openDecline) openDecline.hidden = false;
      });
      declineForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var reason = document.getElementById('pt-paper-reason').value.trim();
        if (!reason || !window.confirm(PAPER.confirmDecline)) return;
        act(declineForm.querySelector('button[type=submit]'), 'declinePaper', { reason: reason }, function (r) {
          p.declinedAt = r.declinedAt;
          p.declineByName = r.declineByName;
          p.declineReason = r.declineReason;
          renderPaper();
          msg(document.getElementById('pt-paper-message'), r.emailed === false ? PAPER.notEmailed : PAPER.emailed, r.emailed !== false);
        });
      });
    }
  }

  /* ---------- Progress ---------- */

  function checkHtml(check) {
    if (!check) return '';
    var out = '';
    if (check.github) {
      var gh = check.github;
      out += gh.ok
        ? '<li class="ok">GitHub <b>' + esc(gh.repo) + '</b>: ' + esc(gh.commits) + ' ' + T.commits + (gh.lastCommit ? ', ' + T.lastCommit + ' ' + esc(fmt(gh.lastCommit)) : '') + '</li>'
        : '<li class="miss">GitHub: ' + esc(gh.error) + '</li>';
    }
    (check.contracts || []).forEach(function (c) {
      var a = '<a href="' + esc(c.explorer) + '" target="_blank" rel="noopener">' + esc(c.address.slice(0, 10)) + '...' + esc(c.address.slice(-6)) + '</a>';
      if (!c.deployed) { out += '<li class="miss">' + a + ': ' + T.notDeployed + '</li>'; return; }
      out += '<li class="ok">' + a + ': ' + T.deployed + '</li>';
      if (c.verified === true) out += '<li class="ok">' + a + ': ' + T.verified + (c.name ? ' (' + esc(c.name) + ')' : '') + '</li>';
      if (c.verified === false) out += '<li class="miss">' + a + ': ' + T.unverifiedSrc + '</li>';
      if (typeof c.txCount === 'number') out += '<li class="' + (c.txCount ? 'ok' : 'miss') + '">' + a + ': ' + esc(c.txCount) + ' ' + T.txs + ', ' + esc(c.callers) + ' ' + T.wallets + '</li>';
    });
    if (check.readme) {
      out += check.readme.ok
        ? '<li class="ok">' + T.readme + ': ' + T.readmeOk + ' (' + esc(check.readme.path) + ', ' + Math.round(check.readme.size / 102.4) / 10 + ' KB)</li>'
        : '<li class="miss">' + T.readme + ': ' + esc(check.readme.error) + '</li>';
    }
    Object.keys(check.links || {}).forEach(function (k) {
      var l = check.links[k];
      if (l) out += '<li class="' + (l.ok ? 'ok' : 'miss') + '">' + esc(T.links[k] || k) + ': ' + (l.ok ? T.linkOk : esc(l.error)) + '</li>';
    });
    return out ? '<ul class="q-list pt-checks">' + out + '</ul><p class="pt-muted pt-small">' + T.checkedAt + ' ' + esc(fmt(check.checkedAt)) + '</p>' : '';
  }

  function renderProgress() {
    if (!me) { mainEl.innerHTML = ''; return; }
    if (!me.group) {
      mainEl.innerHTML = '<div class="inline-warning">' + T.pgNeedGroup + ' <a href="dang-ky-de-tai.html"><b>' + T.register + ' ›</b></a></div>';
      return;
    }
    mainEl.innerHTML = filesCard() + me.milestones.map(function (m) {
      var s = me.progress[m.id];
      if (m.final && me.final) return finalCard(m, s);
      var late = m.deadline && Date.now() > new Date(m.deadline).getTime();
      return '<section class="reg-card" data-ms="' + esc(m.id) + '"><div class="reg-card-head"><b>' + esc(m.id) + '</b><h2>' + esc(m.name) + '</h2></div>' +
        '<p class="reg-card-hint">' + esc(m.desc) + (m.deadline ? ' · ' + T.deadline + ': <b' + (late && !s ? ' class="pt-late"' : '') + '>' + esc(fmt(m.deadline)) + '</b>' : '') + '</p>' +
        '<p class="pt-status">' + (s ? T.lastSub + ': <b>' + esc(fmt(s.timestamp)) + '</b>. ' + T.resubmitHint : '<b>' + T.notYet + '</b>') + '</p>' +
        '<div class="reg-grid">' +
        '<label class="reg-field reg-span"><span>' + T.github + '</span><input type="url" data-f="github" placeholder="https://github.com/user/repo" value="' + esc(s ? s.github : '') + '"></label>' +
        (CFG.contracts ? '<label class="reg-field reg-span"><span>' + T.contracts + '</span><textarea data-f="contracts" rows="2" placeholder="0x..." class="pt-mono">' + esc(s ? s.contracts.join('\n') : '') + '</textarea><small class="reg-count" style="align-self:flex-start">' + T.contractsHint + '</small></label>' : '') +
        '<label class="reg-field"><span>' + T.demo + '</span><input type="url" data-f="demo" placeholder="https://" value="' + esc(s ? s.demo : '') + '"></label>' +
        '<label class="reg-field"><span>' + T.docs + '</span><input type="url" data-f="docs" placeholder="https://" value="' + esc(s ? s.docs : '') + '"></label>' +
        '<label class="reg-field reg-span"><span>' + T.note + '</span><input type="text" data-f="note" maxlength="1000" value="' + esc(s ? s.note : '') + '"></label>' +
        '</div><div class="reg-actions" style="margin-top:14px"><button type="button" class="primary-button" data-submit="' + esc(m.id) + '">' + T.submit + ' <span>›</span></button><p class="pt-msg" data-msg></p></div>' +
        '<div data-check>' + (s ? checkHtml(s.check) : '') + '</div></section>';
    }).join('');
    mainEl.querySelectorAll('.pt-final').forEach(updateContribTotal);
  }

  /* Which project files the group has handed in on Moodle (recorded by the course), with times and file names. */
  function filesCard() {
    var ck = me.checklist;
    if (!ck || !ck.files || !ck.files.length) return '';
    var done = ck.files.filter(function (f) { return f.submittedAt; }).length;
    var rows = ck.files.map(function (f) {
      var ok = !!f.submittedAt;
      var finalReport = f.kind === 'final';
      return '<li class="pt-file' + (ok ? ' is-done' : '') + '">' +
        '<div class="pt-file-no">' + T.ckFile + ' ' + f.index + (f.week ? '<small>' + T.ckWeek + ' ' + esc(f.week) + '</small>' : '') + '</div>' +
        '<div class="pt-file-body"><b>' + esc(f.name) + '</b>' +
        (ok
          ? '<span class="pt-file-when">✓ ' + T.ckDone + ': ' + esc(fmt(f.submittedAt)) + '</span>' +
            (f.fileNames.length ? '<span class="pt-file-names">' + f.fileNames.map(esc).join('<br>') + '</span>' : '') +
            (f.reviewedAt ? '<span class="pt-file-rv">✉ ' + T.ckReviewed + ' ' + esc(fmt(f.reviewedAt)) + '</span>' : '') +
            ((f.attachments || []).length
              ? '<span class="pt-file-att"><b>' + T.ckAtt + '</b>' + f.attachments.map(function (a) {
                  return '<button type="button" class="pt-att-dl" data-att="' + esc(a.id) + '" data-name="' + esc(a.name) + '">⬇ ' + esc(finalReport ? T.ckAttFinal : a.label || a.name) + ' <small>' + esc(a.name) + '</small></button>';
                }).join('') + '<small class="pt-att-note">' + (finalReport ? T.ckAttFinalNote : T.ckAttNote) + '</small></span>'
              : '')
          : '<span class="pt-file-when pt-muted">' + T.ckNotYet + '</span>') +
        '</div></li>';
    }).join('');
    var rounds = (ck.feedbackRounds || []).map(function (r) { return esc(r.round) + ' (' + esc(fmt(r.sentAt, { day: '2-digit', month: '2-digit', year: 'numeric' })) + ')'; });
    return '<section class="reg-card pt-files" id="da-nop"><div class="reg-card-head"><h2>' + T.ckTitle + '</h2><span class="pt-final-tag">' + esc(T.ckCount(done, ck.files.length)) + '</span></div>' +
      '<p class="reg-card-hint">' + T.ckHint + '</p>' +
      '<ul class="pt-file-list">' + rows + '</ul>' +
      (rounds.length ? '<p class="pt-status" style="margin:14px 0 0">✉ ' + T.ckRounds + ': <b>' + rounds.join(', ') + '</b></p>' : '') +
      '</section>';
  }

  /* Final submission: the 5 deliverables + contributions + pledge, locked after the deadline. */
  function finalCard(m, s) {
    var f = me.final;
    var fin = s && s.final;
    var dl = m.deadline ? fmt(m.deadline) : '';
    var val = function (x) { return esc(x || ''); };
    var head = '<section class="reg-card pt-final" data-ms="' + esc(m.id) + '"><div class="reg-card-head"><b>' + esc(m.id) + '</b><h2>' + esc(m.name) + '</h2><span class="pt-final-tag">' + T.fnTag + '</span></div>' +
      '<p class="reg-card-hint">' + esc(m.desc) + (dl ? ' · ' + T.deadline + ': <b' + (f.past && !s ? ' class="pt-late"' : '') + '>' + esc(dl) + '</b>' : '') + '</p>' +
      '<p class="pt-status">' + (s ? T.lastSub + ': <b>' + esc(fmt(s.timestamp)) + '</b>' + (fin && fin.late ? ' <span class="pt-flag">' + T.fnLate + '</span>' : '') : '<b>' + T.notYet + '</b>') + '</p>';
    if (!f.approved) return head + '<div class="inline-warning">' + T.fnNotApproved + '</div>' + (s ? '<div data-check>' + checkHtml(s.check) + '</div>' : '') + '</section>';

    var notice = !f.open ? '<div class="inline-warning">' + esc(T.fnLocked(dl)) + '</div>'
      : f.past ? '<div class="inline-warning">' + T.fnLateOpen + '</div>'
      : '<div class="inline-ok">' + esc(T.fnOpen(dl)) + '</div>';
    var contrib = {};
    ((fin && fin.contributions) || []).forEach(function (c) { contrib[c.studentId] = c; });
    var rows = f.members.map(function (mb) {
      var c = contrib[mb.studentId] || {};
      return '<div class="pt-contrib-row" data-sid="' + esc(mb.studentId) + '"><div class="pt-contrib-name"><b>' + esc(mb.fullName) + '</b><small>' + esc(mb.studentId) + '</small></div>' +
        '<label class="reg-field"><input type="number" min="0" max="100" step="1" inputmode="numeric" data-pct value="' + (c.percent == null ? '' : esc(c.percent)) + '" placeholder="0" aria-label="' + esc(mb.fullName) + ' %"></label>' +
        '<label class="reg-field"><input type="text" maxlength="300" data-tasks value="' + val(c.tasks) + '" placeholder="' + T.fnTasks + '" aria-label="' + esc(mb.fullName) + ' - ' + T.fnTasks + '"></label></div>';
    }).join('');
    var opt = ' <small>(' + T.fnOptional + ')</small>';
    return head + (CFG.moodleUrl ? '<p class="reg-card-hint">' + T.fnSupplemental + ' <a href="' + esc(CFG.moodleUrl) + '" target="_blank" rel="noopener">' + T.fnMoodleHint + '</a></p>' : '') + notice +
      '<fieldset class="pt-fieldset"' + (f.open ? '' : ' disabled') + '>' +
      '<div class="reg-grid">' +
      '<label class="reg-field reg-span"><span>' + T.github + ' <i>*</i></span><input type="url" data-f="github" placeholder="https://github.com/user/repo" value="' + val(s && s.github) + '"><small class="reg-count" style="align-self:flex-start">' + T.fnGithubHint + '</small></label>' +
      (CFG.contracts ? '<label class="reg-field reg-span"><span>' + T.contracts + ' <i>*</i></span><textarea data-f="contracts" rows="2" placeholder="0x..." class="pt-mono">' + esc(s ? s.contracts.join('\n') : '') + '</textarea><small class="reg-count" style="align-self:flex-start">' + T.contractsHint + '</small></label>' : '') +
      '<label class="reg-field"><span>' + T.fnReport + ' <i>*</i></span><input type="url" data-f="docs" placeholder="https://" value="' + val(s && s.docs) + '"></label>' +
      '<label class="reg-field"><span>' + T.fnSlides + ' <i>*</i></span><input type="url" data-f="slides" placeholder="https://" value="' + val(fin && fin.slides) + '"></label>' +
      '<label class="reg-field"><span>' + T.fnVideo + ' <i>*</i></span><input type="url" data-f="video" placeholder="https://drive.google.com/..." value="' + val(fin && fin.video) + '"><small class="reg-count" style="align-self:flex-start">' + T.fnVideoHint + '</small></label>' +
      '<label class="reg-field"><span>' + T.fnDapp + opt + '</span><input type="url" data-f="demo" placeholder="https://" value="' + val(s && s.demo) + '"></label>' +
      '<p class="reg-count reg-span" style="align-self:flex-start;margin:-6px 0 0">' + T.fnLinkHint + '</p>' +
      '</div>' +
      '<div class="pt-contrib"><span class="pt-label">' + T.fnContrib + ' <i class="pt-req">*</i></span><p class="reg-card-hint" style="margin-bottom:10px">' + T.fnContribHint + '</p>' + rows +
      '<p class="pt-contrib-total">' + T.fnTotal + ': <b data-total>0%</b></p></div>' +
      '<label class="pt-pledge"><input type="checkbox" data-pledge><span>' + T.fnPledge + '</span></label>' +
      '<label class="reg-field" style="margin-top:14px"><span>' + T.fnNote + opt + '</span><input type="text" data-f="note" maxlength="1000" value="' + val(s && s.note) + '"></label>' +
      '<div class="reg-actions" style="margin-top:16px"><button type="button" class="primary-button" data-submit="' + esc(m.id) + '" data-final="1">' + T.fnSubmit + ' <span>›</span></button><p class="pt-msg" data-msg></p></div>' +
      '</fieldset>' +
      '<div data-check>' + (s ? checkHtml(s.check) : '') + '</div></section>';
  }

  function updateContribTotal(card) {
    var total = 0;
    card.querySelectorAll('[data-pct]').forEach(function (i) { total += Number(i.value) || 0; });
    var el = card.querySelector('[data-total]');
    if (!el) return;
    el.textContent = total + '%';
    el.className = total === 100 ? 'is-ok' : 'is-bad';
  }

  function finalPayload(card) {
    return {
      slides: card.querySelector('[data-f="slides"]').value.trim(),
      video: card.querySelector('[data-f="video"]').value.trim(),
      pledge: card.querySelector('[data-pledge]').checked,
      contributions: Array.prototype.map.call(card.querySelectorAll('[data-sid]'), function (row) {
        var p = row.querySelector('[data-pct]').value.trim();
        return { studentId: row.dataset.sid, percent: p === '' ? null : Number(p), tasks: row.querySelector('[data-tasks]').value.trim() };
      })
    };
  }

  function savePdf(encoded, name) {
    var bin = atob(encoded);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // Feedback PDFs come from the server only for the signed-in student's own group.
  function downloadAttachment(btn) {
    var label = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = T.loading;
    post({ action: 'downloadFeedbackFile', token: session.token, fileId: btn.dataset.att }).then(function (r) {
      if (!r.ok) { alert(r.message); if (r.code === 'session') { clearSession(); boot(); } return; }
      savePdf(r.dataBase64, r.name || btn.dataset.name || 'nhan-xet.pdf');
    }).catch(function () { alert(T.netErr); })
      .finally(function () { btn.disabled = false; btn.innerHTML = label; });
  }

  function bindProgress() {
    mainEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-att]');
      if (b && PAGE === 'progress') downloadAttachment(b);
    });
    mainEl.addEventListener('input', function (e) {
      if (e.target.matches('[data-pct]')) updateContribTotal(e.target.closest('[data-ms]'));
    });
    mainEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-submit]');
      if (!b || PAGE !== 'progress') return;
      var card = b.closest('[data-ms]');
      var v = function (f) { var el = card.querySelector('[data-f="' + f + '"]'); return el ? el.value.trim() : ''; };
      var m = card.querySelector('[data-msg]');
      var isFinal = !!b.dataset.final;
      var label = b.innerHTML;
      var data = { action: 'submitProgress', token: session.token, milestone: b.dataset.submit, github: v('github'), contracts: v('contracts'), demo: v('demo'), docs: v('docs'), note: v('note') };
      if (isFinal) {
        var extra = finalPayload(card);
        Object.keys(extra).forEach(function (k) { data[k] = extra[k]; });
      }
      b.disabled = true;
      b.textContent = T.checking;
      post(data)
        .then(function (r) {
          if (!r.ok) {
            msg(m, r.message, false);
            if (r.code === 'session') { clearSession(); boot(); }
            if (r.code === 'locked') loadMe();
            return;
          }
          me.progress = r.progress;
          renderProgress();
          var c = mainEl.querySelector('[data-ms="' + b.dataset.submit + '"] [data-msg]');
          if (c) msg(c, isFinal ? (r.emailed ? T.fnSubmitted : T.fnSubmittedNoMail) : T.submitted, true);
        }).catch(function () { msg(m, T.netErr, false); })
        .finally(function () { b.disabled = false; b.innerHTML = label; });
    });
  }

  /* ---------- Find a group ---------- */

  function matchScore(item) {
    var p = me && me.profile;
    if (!p) return 0;
    var shared = item.tracks.filter(function (t) { return p.tracks.indexOf(t) !== -1; }).length;
    var newSkills = item.skills.filter(function (s) { return p.skills.indexOf(s) === -1; }).length;
    return shared * 2 + newSkills;
  }

  function renderFindGroup(listOnly) {
    var b = board;
    var skills = (b && b.skills) || (me && me.skills) || [];
    var p = me && me.profile;
    var form = '';
    if (me) {
      var inGroup = !!me.group;
      form = '<section class="reg-card"><div class="reg-card-head"><h2>' + T.fgPost + '</h2></div><p class="reg-card-hint">' + T.fgPostHint + '</p>' +
        '<div class="pt-checks-grid"><div><span class="pt-label">' + T.fgTracks + '</span>' + Object.keys(TRACKS).map(function (k) {
          return '<label class="pt-chip"><input type="checkbox" data-track value="' + k + '"' + (p && p.tracks.indexOf(k) !== -1 ? ' checked' : '') + '> ' + esc(TRACKS[k]) + '</label>';
        }).join('') + '</div><div><span class="pt-label">' + T.fgSkills + '</span>' + skills.map(function (s) {
          return '<label class="pt-chip"><input type="checkbox" data-skill value="' + esc(s) + '"' + (p && p.skills.indexOf(s) !== -1 ? ' checked' : '') + '> ' + esc(s) + '</label>';
        }).join('') + '</div></div>' +
        (inGroup ? '<label class="reg-field" style="max-width:240px;margin-top:12px"><span>' + T.fgNeeded + '</span><input type="number" id="fg-needed" min="1" max="5" value="' + esc(p ? p.needed || 1 : 1) + '"></label>' : '') +
        '<label class="reg-field" style="margin-top:12px"><span>' + T.fgNote + '</span><textarea id="fg-note" rows="3" maxlength="500">' + esc(p ? p.note : '') + '</textarea></label>' +
        '<div class="reg-actions" style="margin-top:14px"><button type="button" class="primary-button" id="fg-save">' + T.fgSave + ' <span>›</span></button>' +
        (p ? '<button type="button" class="outline-button" id="fg-remove">' + T.fgRemove + '</button>' : '') + '<p class="pt-msg" id="fg-msg"></p></div></section>';
    } else {
      form = '<p class="pt-muted" style="margin:0 0 16px">' + T.fgSignInToPost + '</p>';
    }
    var list = '';
    if (!b) list = '<p class="tl-status">' + T.loading + '</p>';
    else {
      var q = (document.getElementById('fg-q') || {}).value || '';
      var tf = (document.getElementById('fg-track') || {}).value || '';
      var filt = function (x) {
        if (tf && x.tracks.indexOf(tf) === -1) return false;
        if (!q) return true;
        return [x.fullName, x.groupName, x.title, x.note, x.skills.join(' ')].join(' ').toLowerCase().indexOf(q.toLowerCase()) !== -1;
      };
      var sortFn = function (a, c) { return matchScore(c) - matchScore(a) || String(c.updatedAt).localeCompare(String(a.updatedAt)); };
      var card = function (x, isTeam) {
        var good = me && me.profile && matchScore(x) >= 3;
        return '<article class="tl-card pt-post">' +
          '<div class="tl-card-head"><div class="tl-card-group"><b>' + esc(isTeam ? x.groupName : x.fullName) + '</b><span>' + esc(isTeam ? T.fgNeeds(x.needed, x.members) : x['class']) + '</span></div>' +
          (good ? '<span class="ref-badge ok">' + T.fgMatch + '</span>' : '') + '</div>' +
          (isTeam && x.title ? '<p class="pt-title">' + esc(x.title) + '</p>' : '') +
          '<div class="group-tags">' + x.tracks.map(function (t) { return '<span class="tl-tag tl-track-' + esc(t) + '">' + esc(TRACKS[t] || t) + '</span>'; }).join(' ') +
          x.skills.map(function (s) { return ' <span class="tl-tag tl-level">' + esc(s) + '</span>'; }).join('') + '</div>' +
          (x.note ? '<p class="pt-note">' + esc(x.note) + '</p>' : '') +
          '<p class="pt-small"><span class="pt-muted">' + T.fgContact + ':</span> ' + (isTeam ? esc(x.contactName) + ' · ' : '') + '<a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a> · <span class="pt-muted">' + esc(fmt(x.updatedAt)) + '</span></p></article>';
      };
      var teams = b.teams.filter(filt).sort(sortFn), people = b.people.filter(filt).sort(sortFn);
      list = '<div class="tl-toolbar pt-toolbar"><input type="search" id="fg-q" placeholder="' + T.fgSearch + '" value="' + esc(q) + '"><select id="fg-track"><option value="">' + T.fgFilter + '</option>' +
        Object.keys(TRACKS).map(function (k) { return '<option value="' + k + '"' + (tf === k ? ' selected' : '') + '>' + esc(TRACKS[k]) + '</option>'; }).join('') + '</select></div>' +
        '<p class="tl-count">' + T.fgUngrouped(b.ungrouped) + '</p>' +
        '<h2 class="pt-h2">' + T.fgTeams + ' <span class="chip">' + teams.length + '</span></h2>' + (teams.length ? '<div class="tl-list">' + teams.map(function (x) { return card(x, true); }).join('') + '</div>' : '<p class="tl-empty">' + T.fgEmpty + '</p>') +
        '<h2 class="pt-h2">' + T.fgPeople + ' <span class="chip">' + people.length + '</span></h2>' + (people.length ? '<div class="tl-list">' + people.map(function (x) { return card(x, false); }).join('') + '</div>' : '<p class="tl-empty">' + T.fgEmpty + '</p>');
    }
    var focused = document.activeElement && document.activeElement.id;
    // Form and list live in separate boxes so typing in the search box
    // never wipes an unsaved post.
    if (!document.getElementById('fg-form')) mainEl.innerHTML = '<div id="fg-form"></div><div id="fg-list"></div>';
    if (!listOnly) document.getElementById('fg-form').innerHTML = form;
    document.getElementById('fg-list').innerHTML = list;
    if (focused === 'fg-q') { var el = document.getElementById('fg-q'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }

  function loadBoard() {
    return post({ action: 'findGroupBoard' }).then(function (r) { if (r.ok) { board = r; renderPage(); } }).catch(function () {});
  }

  function bindFindGroup() {
    mainEl.addEventListener('input', function (e) {
      if (PAGE === 'findgroup' && (e.target.id === 'fg-q' || e.target.id === 'fg-track')) renderFindGroup(true);
    });
    mainEl.addEventListener('click', function (e) {
      if (PAGE !== 'findgroup') return;
      var m = document.getElementById('fg-msg');
      if (e.target.closest('#fg-save')) {
        var tracks = Array.prototype.map.call(mainEl.querySelectorAll('[data-track]:checked'), function (i) { return i.value; });
        var skills = Array.prototype.map.call(mainEl.querySelectorAll('[data-skill]:checked'), function (i) { return i.value; });
        var neededEl = document.getElementById('fg-needed');
        post({ action: 'saveProfile', token: session.token, tracks: tracks, skills: skills, note: document.getElementById('fg-note').value, needed: neededEl ? neededEl.value : 0 })
          .then(function (r) {
            if (!r.ok) { msg(m, r.message, false); return; }
            me.profile = { tracks: tracks, skills: skills, note: document.getElementById('fg-note').value, needed: neededEl ? Number(neededEl.value) : 0 };
            return loadBoard().then(function () { msg(document.getElementById('fg-msg'), T.fgSaved, true); });
          }).catch(function () { msg(m, T.netErr, false); });
      }
      if (e.target.closest('#fg-remove')) {
        post({ action: 'saveProfile', token: session.token, remove: true }).then(function (r) {
          if (!r.ok) { msg(m, r.message, false); return; }
          me.profile = null;
          return loadBoard().then(function () { msg(document.getElementById('fg-msg'), T.fgRemoved, true); });
        }).catch(function () { msg(m, T.netErr, false); });
      }
    });
  }

  /* ---------- Defense ---------- */

  var defense = null;

  function defenseTime(iso) {
    return fmt(iso, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });
  }

  function defenseDate(iso) {
    return fmt(iso, { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
  }

  function renderDefense() {
    if (!defense) { mainEl.innerHTML = '<p class="tl-status">' + T.loading + '</p>'; return; }
    var myCode = me && me.group ? me.group.groupCode : '';
    var mine = defense.slots.filter(function (s) { return myCode && s.groupCode === myCode; })[0];
    var assigned = mine && mine.assigned;
    var canBook = defense.open && !assigned && me && me.group && me.group.reviewStatus === 'approved';
    var head = assigned || !defense.open ? '<div class="inline-warning">' + (assigned ? T.dfAssigned : T.dfClosed) + '</div>'
      : '<div class="inline-warning">' + T.dfOpenHint + (me && me.group && me.group.reviewStatus !== 'approved' ? ' <b>' + T.dfNotApproved + '</b>' : '') + '</div>';
    if (mine) head += '<div class="pt-mine">' + T.dfMine + ' <b>' + esc(defenseDate(mine.start)) + ', ' + esc(defenseTime(mine.start)) + ' - ' + esc(defenseTime(mine.end)) + '</b>' + (mine.room ? ' · ' + esc(mine.room) : '') + '</div>';
    if (!defense.slots.length) { mainEl.innerHTML = head + '<p class="tl-empty">' + T.dfEmpty + '</p>'; return; }
    var days = {}, order = [];
    defense.slots.forEach(function (s) {
      var d = defenseDate(s.start);
      if (!days[d]) { days[d] = []; order.push(d); }
      days[d].push(s);
    });
    mainEl.innerHTML = head + order.map(function (d) {
      return '<h2 class="pt-h2">' + esc(d) + '</h2><div class="pt-slots">' + days[d].map(function (s) {
        var isMine = myCode && s.groupCode === myCode;
        var past = new Date(s.start).getTime() < Date.now();
        var start = esc(defenseTime(s.start)), end = esc(defenseTime(s.end));
        var presentation = s.presentationStart ? esc(defenseTime(s.presentationStart)) : '';
        return '<div class="pt-slot' + (isMine ? ' mine' : s.groupCode ? ' taken' : '') + '">' +
          '<div class="pt-slot-time">' + start + ' - ' + end + '</div>' +
          (presentation ? '<div class="pt-muted pt-small">' + T.dfPrep + ' · ' + start + ' - ' + presentation + '<br>' + T.dfPresent + ' · ' + presentation + ' - ' + end + '</div>' : '') +
          (s.room ? '<div class="pt-muted pt-small">' + esc(s.room) + '</div>' : '') +
          (s.groupCode ? '<div class="pt-slot-group"><b>' + esc(isMine ? T.dfYours + ': ' : '') + esc(s.groupName) + '</b><span>' + esc(s.title) + '</span></div>'
            : '<div class="pt-muted">' + T.dfFree + '</div>') +
          (canBook && !s.groupCode && !past ? '<button type="button" class="outline-button btn-sm" data-book="' + esc(s.id) + '">' + T.dfBook + '</button>' : '') +
          '</div>';
      }).join('') + '</div>';
    }).join('') + '<p class="pt-msg" id="df-msg"></p>';
  }

  function loadDefense() {
    return post({ action: 'defenseBoard' }).then(function (r) { if (r.ok) { defense = r; renderPage(); } }).catch(function () {
      mainEl.innerHTML = '<div class="inline-warning">' + T.netErr + '</div>';
    });
  }

  function bindDefense() {
    mainEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-book]');
      if (!b || PAGE !== 'defense') return;
      b.disabled = true;
      b.textContent = T.checking;
      post({ action: 'bookSlot', token: session.token, slotId: b.dataset.book }).then(function (r) {
        if (!r.ok) { msg(document.getElementById('df-msg'), r.message, false); b.disabled = false; b.textContent = T.dfBook; return; }
        return loadDefense().then(function () {
          msg(document.getElementById('df-msg'), T.dfBooked, true);
          var mine = mainEl.querySelector('.pt-mine');
          if (mine) mine.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }).catch(function () { msg(document.getElementById('df-msg'), T.netErr, false); });
    });
  }

  /* ---------- Boot ---------- */

  function renderPage() {
    if (PAGE === 'progress') renderProgress();
    else if (PAGE === 'paper') renderPaper();
    else if (PAGE === 'findgroup') renderFindGroup();
    else renderDefense();
  }

  function boot() {
    session = loadSession();
    if (session) loadMe(); else { renderLogin(); renderPage(); }
    if (PAGE === 'findgroup') loadBoard();
    if (PAGE === 'defense') loadDefense();
  }

  if (root.dataset.portal === 'progress') {
    window.addEventListener('hashchange', function () {
      if (paperHash || location.hash.indexOf('#paper=') === 0) location.reload();
    });
  }
  if (PAGE === 'paper') {
    document.title = PAPER.title + ' · ' + COURSE;
    document.querySelector('.week-header h1').textContent = PAPER.title;
    document.querySelector('.week-tag').textContent = 'PROJECT LAB · ' + COURSE;
    document.querySelector('.week-meta').style.display = 'none';
    document.querySelector('.breadcrumb').lastChild.textContent = PAPER.title;
    root.querySelector('.reg-intro').textContent = PAPER.intro;
    document.querySelectorAll('.lang-switch a').forEach(function (a) { a.hash = paperHash; });
  }
  if (PAGE === 'progress') bindProgress();
  if (PAGE === 'findgroup') bindFindGroup();
  if (PAGE === 'defense') bindDefense();
  boot();
})();
