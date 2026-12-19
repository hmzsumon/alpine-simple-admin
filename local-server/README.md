# Alpine Local Server 1.1.39 · Faster local recovery

SQLite সার্ভার চালুর সময় পুরোনো রেকর্ড আবার সিঙ্কের তালিকায় যোগ করা বন্ধ হয়েছে। প্রতিটি পরিবর্তনের সঙ্গে আগে থেকেই সংরক্ষিত সিঙ্ক এন্ট্রি এবং অসমাপ্ত ব্যাচ রাখা হয়। স্থানীয় API প্রস্তুত হওয়ার পরে ক্লাউড সিঙ্ক শুরু হয়; ক্লাউডের উত্তর না পেলেও স্থানীয় সার্ভার চালু হতে পারে। সংযোগ পরীক্ষার মোট সময়ও সীমিত করা হয়েছে, যাতে অসম্পূর্ণ উত্তর পেলে পুনরায় চেষ্টার ব্যবস্থা আটকে না থাকে।

Update: Server PC-তে **Stop and exit** চাপুন। একই Windows account-এ এই installer দিয়ে বর্তমান installation আপডেট করুন, তারপর Alpine Local Server খুলুন। নতুন Owner setup বা database reset করবেন না। Server PC-র Chrome-এ `http://127.0.0.1:4250/health` খুলে `status: ok` দেখুন। কাউন্টার থেকে বর্তমান LAN ঠিকানায় যোগাযোগ পরীক্ষা করুন।

পরীক্ষা: ইন্টারনেটের উত্তর সম্পূর্ণ বন্ধ থাকা অবস্থায় ২০,০০০ সংরক্ষিত সিঙ্ক এন্ট্রিসহ তিনবার স্থানীয় সার্ভার চালু ও পুনরায় চালু করা হয়েছে। বাস্তব রেস্টুরেন্ট PC-তে আপডেট বসানোর পর যাচাই করতে হবে। নতুন লগে চালুর ধাপ, সময় এবং process বন্ধ হওয়ার তথ্য থাকবে।

## আগের সুবিধা: Secondary waiter printing and continuous order entry

ওয়েটার অ্যাপের নতুন অর্ডার মূল কাউন্টারের প্রিন্টারে আগের মতো বের হবে। দ্বিতীয় PC-তেও আলাদা একটি কপি অটো প্রিন্ট হবে। প্রত্যেক PC-র কপি আলাদাভাবে সংরক্ষিত হয়, তাই সিঙ্ক বা অ্যাপ পুনরায় খুললে একই PC-তে আবার অটো প্রিন্ট হবে না। নতুন সুবিধা চালুর আগের পুরোনো বিল নিজে থেকে প্রিন্ট হবে না। দ্বিতীয় PC-তে Windows receipt printer নির্বাচন করুন এবং Settings-এ ওয়েটারের অর্ডারের অটো প্রিন্ট চালু রাখুন।

Counter 1.0.24-এ দ্বিতীয় PC-তেও New order window ও Ctrl+Shift+N কাজ করে। প্রতিটি উইন্ডোর ড্রাফট আলাদা; শুধু সফলভাবে সেভ করা ফর্ম খালি হবে। সেভ ও পেমেন্টের পর New order পেজেই থাকবে। দ্বিতীয় PC থেকে পেমেন্ট করা যাবে না।

প্রথমে Server 1.1.8, তারপর দ্বিতীয় PC-তে Counter 1.0.24 বসান। মূল PC-র আগের প্রিন্টের জন্য Counter আপডেট বাধ্যতামূলক নয়। মূল PC-তেও New order-এর নতুন আচরণ পেতে সুবিধামতো Counter আপডেট দিন। সেলসের সময় লগইন করা মূল Counter খোলা রাখলে সার্ভারের বিরতিতে বৈধ সেশনে লোকাল অর্ডার, পেমেন্ট ও USB প্রিন্ট চলবে; সার্ভার ফিরে এলে সিঙ্ক হবে। Counter অ্যাপ নিজে আপডেটের সময় সেটি বন্ধ করতে হবে। কোনো ডাটা মুছবেন বা নতুন Owner setup করবেন না।


Admin → Overview-এ **হলভিত্তিক বিক্রি** দেখা যাবে। Gents ও Family কাউন্টার কম্বাইন থাকলেও প্রতিটি হলের বিক্রি, আদায় ও বাকি আলাদা। Sales & category reports-এ হল নির্বাচন করে বিলের তালিকা ও PDF/Excel/CSV/print বের করা যায়। হলভিত্তিক মোট উপরের মোট বিক্রিরই অংশ; পুনরায় যোগ করবেন না। পুরোনো বিলে হলের তথ্য না থাকলে Hall not recorded হিসেবে থাকবে। পেমেন্টের কাউন্টার ও ক্যাশ হিসাব একই থাকবে।

প্রথমে Server 1.1.7, তারপর সব PC-তে Counter 1.0.23 ইনস্টল করুন। আগের ইনস্টলেশনের ওপর আপডেট দিন; settings/database রাখুন।

Heartbeat ও একই অনুমতি বারবার পড়ায় আর নতুন সিঙ্কের চক্র শুরু হয় না। স্বাভাবিক ব্যাকগ্রাউন্ড সিঙ্কে অর্ডার লেখার ইনপুট বন্ধ হবে না; ফোকাস, টাইপ করা লেখা ও স্ক্রল রাখা হয়। Admin থেকে Revoke করলে চলমান সংযোগ বন্ধ হয় এবং মূল তালিকা থেকে PC সরে যায়। ব্যাকগ্রাউন্ড সিঙ্ক নিজে থেকে আবার সংযোগ দেবে না; ক্যাশিয়ারকে স্পষ্টভাবে পুনরায় সংযোগ দিতে হবে।

দ্বিতীয় PC-তে আলাদা Admin অনুমতি ছাড়াই যেকোনো ক্যাশিয়ার নিজের অ্যাকাউন্ট দিয়ে অর্ডার ও প্রিন্ট করতে পারবেন। পেমেন্ট মূল PC-তে থাকবে। আগের ক্যাশিয়ারের কোনো নিশ্চিত না হওয়া অনুরোধ থাকলে আগে সেটি যাচাই করতে হবে; ড্রাফট ও প্রিন্টের কাজ না মুছে অ্যাকাউন্ট বদলানো হয়।


## একই কাউন্টারে দুই PC

Server 1.1.7 এবং Counter 1.0.23 ইনস্টল করুন। মূল PC স্বাভাবিকভাবে কাউন্টার খুলে চালু রাখবে ও পেমেন্ট নেবে। দ্বিতীয় PC-র Login-এ **দ্বিতীয় PC: শুধু অর্ডার ও প্রিন্ট** নির্বাচন করুন। একই সার্ভারের ঠিকানা দিয়ে যেকোনো ক্যাশিয়ার লগইন করে কাউন্টার নির্বাচন করলেই সংযোগ হবে; আলাদা Admin অনুমতি লাগবে না। Settings থেকে এই PC-র নিজের USB printer নির্বাচন করে test slip দিন। মূল PC-র heartbeat ৪৫ সেকেন্ডের বেশি পুরোনো হলে বা মূল কাউন্টার বন্ধ থাকলে নতুন অর্ডার ও reprint বন্ধ থাকবে। মূল PC আবার চালু হলে Refresh করুন।

দ্বিতীয় PC-তে পেমেন্ট, ক্যাশ মুভমেন্ট বা দিন খোলা/বন্ধ করা যাবে না। তার অর্ডার সার্ভারে জমা হয় এবং মূল PC থেকে বিল নেওয়া যায়। অর্ডার দেওয়ার সময় সার্ভারের LAN/Wi-Fi সংযোগ চালু থাকতে হবে। উত্তর মাঝপথে হারালে একই অনুরোধ আবার যাচাই হয়; নতুন করে একই অর্ডার লিখবেন না। যাচাই/বাতিল বাটন জমা হয়ে যাওয়া অর্ডার মুছে না দিয়ে তার receipt ফিরিয়ে আনে; জমা না হলে আগের request বন্ধ করে draft সম্পাদনার সুযোগ দেয়। অর্ডার দেওয়া PC-তেই অটো প্রিন্ট হয়; অন্য PC-তে চাইলে manual reprint করতে পারবেন।

প্রতিটি PC-র Settings → **এই PC-র পছন্দের হল** নির্বাচন করুন। New order-এ সেটি অটো সিলেক্ট থাকবে; একই কাউন্টারের অন্য উপলব্ধ হলগুলোও বেছে নেওয়া যাবে।

প্রিন্টারের তালিকা Settings-এ প্রতি পাঁচ সেকেন্ডে আপডেট হয়; **Detect / refresh printers** দিয়েও দেখা যায়। পুরনো নির্বাচন অনুপস্থিত থাকলে একটি শনাক্তযোগ্য রিসিট প্রিন্টার স্বয়ংক্রিয়ভাবে নির্বাচিত হয়। একাধিক রিসিট প্রিন্টার থাকলে নিজে বেছে নিন। Windows-এ driver ইনস্টল থাকতে হবে।

## মূল কাউন্টার PC হঠাৎ বন্ধ হলে

অন্য PC-তে একই ক্যাশিয়ারের অ্যাকাউন্ট দিয়ে লগইন করুন। পুরনো PC বন্ধ থাকার ৪৫ সেকেন্ড পর ওই কাউন্টারের **এই PC-তে পুনরায় চালু করুন** চাপুন ও নিশ্চিত করুন। সার্ভারে সিঙ্ক হওয়া অর্ডার, পেমেন্ট ও খোলা ক্যাশ ডে নতুন PC-তে থাকবে। Settings থেকে নতুন PC-র প্রিন্টার নির্বাচন করুন। পুরনো PC ফিরে এলে পুরনো সংযোগ দিয়ে পেমেন্ট জমা দিতে পারবে না; তার সিঙ্ক না হওয়া কাজ সম্পূর্ণ SQLite recovery backup-এ থাকবে। বন্ধ PC-র সিঙ্ক না হওয়া ডাটা নতুন PC-তে নিজে থেকে পাওয়া যায় না।

## সাদা স্ক্রিন ও পুনরায় চালু হওয়া

পর্দা আটকে গেলে সেটি নিজে থেকে নতুন করে খোলে; সচল API বন্ধ হয় না। আগের manager পুরো আটকে থাকলে আবার app খুলে তার executable ও Windows process জন্ম-পরিচয় যাচাই করে শুধু আটকে থাকা Alpine instance পুনরায় চালু করা হয়। API প্রস্তুত হলেই ফোনের discovery কাজ শুরু করে, Admin পুরো চালু হওয়া পর্যন্ত অপেক্ষা করে না। স্বাভাবিক Shutdown/Restart ও অসম্পূর্ণ settings write থেকে recovery পরীক্ষা করা হয়েছে। বিদ্যুৎ বা SSD নষ্ট হওয়ার সব পরিস্থিতিতে ডাটা অক্ষত থাকার নিশ্চয়তা দেওয়া যায় না।

Update: app পুরো বন্ধ করে বর্তমান installation-এর ওপর নতুন installer বসান; AppData, settings ও database রাখুন। আগের সক্রিয় সার্ভার নতুন করে Owner setup করবেন না।

বর্তমান Windows Counter, Android Waiter এবং Admin রেখেই একটি PC-তে লোকাল সার্ভার চলে। নতুন KOT বা অন্য কাজের নিয়ম যোগ করা হয়নি। এই সংস্করণে নতুন সেটআপে SQLite ব্যবহৃত হয়; MongoDB ইনস্টল বা engine download লাগে না। Cloud আগের MongoDB-তেই থাকে।

## সার্ভারের ঠিকানা কপি

চলমান সার্ভারের প্রতিটি LAN/Wi-Fi ঠিকানার পাশে **কপি করুন** বাটন আছে। চাপলে `http://IP:4250` পুরো ঠিকানাটি Windows clipboard-এ যায় এবং **কপি হয়েছে ✓** দেখায়। Counter/Waiter-এর server address ঘরে paste করুন। একাধিক ঠিকানা থাকলে আপনার ডিভাইসের নেটওয়ার্ক থেকে পৌঁছানো যায় এমন ঠিকানাটি বেছে নিন। বর্তমান ইনস্টলেশনের ওপর 1.1.5 বসান; settings/database folder রেখে দিন।

## অফলাইন সার্ভারে হিস্ট্রি রিসেট

অনলাইন Admin → Developer tools → Unlock → Prepare history reset → Preview → `RESET HISTORY` লিখে Confirm করুন। সার্ভার PC বন্ধ থাকলেও অনুরোধ ক্লাউডে থাকে। PC ক্লাউডে যুক্ত হলে এই সংস্করণ অনুরোধটি একবার প্রয়োগ করে: সব অর্ডার, বুকিং, পেমেন্ট, ক্যাশ ও লেনদেনের রিপোর্ট রিসেট হয়; মেনু/দাম, কর্মী/পাসওয়ার্ড, হল/টেবিল ও কাউন্টার সেটআপ থাকে। PC-তে প্রয়োগের সময় পর্যন্ত হিস্ট্রি মুছবে, অফলাইনে নেওয়া অর্ডারসহ। প্রয়োগের আগে PC-তে encrypted backup থাকে।

অবস্থা আলাদা: queued = PC-র অপেক্ষায়; applied = PC-তে রিসেট হয়েছে, সিঙ্ক বাকি; synced = ক্লাউডে সিঙ্কও হয়েছে। বন্ধ PC-র ডাটা সঙ্গে সঙ্গে মোছার দাবি করা হয় না। নিশ্চিত অনুরোধ বাতিল করা যায় না। পুরনো server সংস্করণ রিসেট প্রয়োগ করতে পারে না; 1.1.3 বা পরের সংস্করণ দিয়ে খুলতে হবে। পুরনো জমে থাকা batch নতুন করে গঠিত হয়, তাই পুরনো টাকা/অর্ডার ফিরে আসে না। সার্ভারের enrollment/পরিচয় বদলায় না।

## সেটআপে ক্লাউড সংযোগ

Manager-এর Owner setup/cancel/resume অনুরোধ এখন Electron-এর Chromium network stack ব্যবহার করে, Windows-এর browser network/proxy ব্যবস্থার সঙ্গে সামঞ্জস্যের জন্য। ব্যর্থ হলে নির্দিষ্ট error code ও endpoint path `logs/manager.log`-এ লেখা হয়; password/token লেখা হয় না। API-এর background sync-এ network error code status-এ পাওয়া যায়। স্বয়ংক্রিয়ভাবে setup-এর POST পুনরায় পাঠানো হয় না। ব্রাউজারে /health OK হওয়া মানেই app-এর সব request সফল হয়েছে নয়; লক্ষ্য PC-র নির্দিষ্ট কারণ তার নতুন log দিয়ে যাচাই করতে হবে।

## ফোনে সার্ভার অটোমেটিক খোঁজা

Waiter 1.0.19-simple এবং এই Server 1.1.3 ব্যবহার করুন। প্রথমবার Server app-এ **Private LAN-এ সংযোগ দিন** চাপুন এবং Windows-এর অনুমতি দিন। একই restaurant Wi-Fi-তে ফোনে **সার্ভার অটোমেটিক খুঁজুন** চাপুন। Server PC-তে দেখানো ৮ অক্ষরের কোড মিলিয়ে restaurant নির্বাচন করে লগইন করুন। এরপর একই server-এর IP বদলালে app তার সংরক্ষিত পরিচয় যাচাই করে নতুন ঠিকানায় যাবে। নতুন server/নতুন restaurant হলে আবার কোড মিলিয়ে নির্বাচন করতে হবে।

Discovery UDP 4252-এ শুধু private LAN-এ উত্তর দেয়। প্রতিটি fresh nonce, advertised IP/API port ও restaurant identity-তে persistent server key-এর RSA signature থাকে। Password/session token discovery-তে পাঠানো হয় না। ভুল key বা ভিন্ন server-এ অর্ডার স্বয়ংক্রিয়ভাবে পাঠানো হয় না। Router guest/client isolation বা Windows Public network/firewall discovery আটকে রাখলে আগে trusted Private LAN access ঠিক করতে হবে।

## বিদ্যুৎ যাওয়া, Restart ও Shutdown

Windows-এ আগের user account দিয়ে sign-in করলে সক্রিয় সার্ভার আগের setup দিয়েই চালু হবে। নতুন Owner setup লাগবে না। এটি Windows service নয়; sign-in হওয়ার আগে সার্ভার চলে না।

- SQLite-এর WAL, FULL synchronous commit ও startup integrity check রাখা হয়েছে। অসম্পূর্ণ transaction rollback হয়; সেভ হওয়া record ও sync outbox একসঙ্গে থাকে।
- Settings file flush করে atomically বসে এবং একটি encrypted previous generation রাখা হয়। প্রধান ফাইল অসম্পূর্ণ হলে valid pending/previous settings থেকে একই restaurant identity ফিরে আসে। Windows account-এর DPAPI দিয়ে নতুন settings সুরক্ষিত থাকে; UI cache নষ্ট হলেও তার ওপর credentials নির্ভর করে না। পুরনো Electron-encrypted settings পড়া ও upgrade-এর সামঞ্জস্য রাখা হয়েছে।
- Manager বন্ধ/ক্র্যাশ হলে private Windows Job Object তার API/Admin process বন্ধ করে; সেগুলো পেছনে থেকে port আটকে রাখে না। অপরিচিত process বা অন্য service kill করা হয় না।
- GPU acceleration ও persistent browser session cache ব্যবহার করা হয় না। Renderer crash হলে পর্দা আবার খোলে; startup ব্যর্থ হলে কারণ ও Restart বাটন দেখায়। তিনবার স্বাস্থ্য-পরীক্ষা ব্যর্থ হলে সার্ভার আবার চালুর চেষ্টা করে।
- সব settings copy পড়া না গেলে database রেখে recovery screen দেখায়; চুপচাপ নতুন restaurant বানায় না। **সার্ভার পুনরায় চালু করুন** ও **Stop and exit** বাটন পাওয়া যাবে।

Update: পুরনো app পুরো বন্ধ করে 1.1.5 installer বর্তমান installation-এর ওপর বসান। সাদা পর্দায় বন্ধ না হলে Ctrl+Shift+Esc → Task Manager → Details → Alpine Local Server.exe → End process tree; তারপর update করুন। Server-এর settings/database folder রেখে দিন। Hardware/storage damage বা বিদ্যুৎ না থাকা অবস্থায় চালু থাকা সফটওয়্যার দিয়ে নিশ্চিত করা যায় না।

## প্রথম পরীক্ষা

1. লক্ষ্য PC: Windows 10 x64, Pentium G3260, 4 GB RAM। SSD-তে ইনস্টল করুন। এই নির্দিষ্ট পুরোনো PC-তে installer ও server engine চালিয়ে বাস্তব পরীক্ষা বাকি; development-এর পরীক্ষা অন্য PC-তে হয়েছে।
2. Installer বসিয়ে Alpine Local Server খুলুন। প্রথমে **server engine প্রস্তুত করুন** চাপুন। এটি ইন্টারনেট ছাড়াই SQLite তৈরি ও integrity check করবে।
3. পুরোনো laptop server এখনো active থাকলে এই ধাপেই থামুন। একসঙ্গে দুইটি মূল সার্ভার চালু করা যাবে না। এই পরীক্ষার পুরোনো লোকাল হিসাব স্থানান্তরের প্রয়োজন নেই; পুরোনো cloud enrollment সরিয়ে নতুন PC সক্রিয় করার কাজ আলাদা।
4. নতুন মূল সার্ভার চালুর সময় সব Counter-এর Sync শেষ করে Sign out করুন এবং Waiter-এর অপেক্ষমাণ অর্ডার পাঠান। প্রথম Owner setup-এ ইন্টারনেট লাগবে। Owner-এর বর্তমান mobile/email ও password দিয়ে সেটআপ করুন। Staff/Admin দিয়ে server enrollment করা যাবে না।
5. দেখানো ঠিকানা, যেমন `http://192.168.1.100:4250`, Counter-এর **Restaurant server** এবং Waiter-এর **রেস্টুরেন্ট সার্ভার সেটিংস**-এ দিন। IP-টি সার্ভার PC-এর বর্তমান LAN/Wi-Fi IP হতে হবে। অন্য PC বা ফোনে database বসাতে হবে না।
6. প্রতিটি Counter-এ তার নিজের USB printer নির্বাচন করে Print test slip চালান। তারপর ফোন থেকে একটি পরীক্ষার অর্ডার, bill print ও payment যাচাই করুন। Physical printer এই সফটওয়্যার পরীক্ষায় ব্যবহার করা হয়নি।

## ইন্টারনেট ও নেটওয়ার্ক

প্রথম setup-এর পর একই LAN/Wi-Fi-তে স্থানীয় login, order, bill/payment এবং report চলে। Internet গেলে LAN/Wi-Fi চালু রাখতে হবে। Internet ফিরলে সংরক্ষিত পরিবর্তন cloud-এ যায়। দূর থেকে Admin-এর নতুন কাজের জন্য মূল সার্ভার PC online থাকতে হবে; offline cloud report-এ শেষ সিঙ্কের তথ্য থাকে।

Server PC-এর IP স্থায়ী রাখুন। LAN ও Wi-Fi আলাদা subnet হলে অ্যাপে সেই ডিভাইস থেকে পৌঁছানো যায় এমন server IP দিন। অন্য PC-এর Chrome-এ `http://SERVER-IP:4250/health` খুলে `status: ok` দিয়ে আগে যোগাযোগ যাচাই করুন।

LAN scan-এ PC, ফোন, router বা printer দেখা যেতে পারে; ARP-এর সংখ্যা মোট PC-র নিশ্চিত সংখ্যা নয়। **সংযুক্ত PC ও ফোন** তালিকায় এই server-এ app ব্যবহার করা কর্মী, IP, counter ও last seen দেখায়।

## চালু রাখা

Server PC-এর Sleep বন্ধ রাখুন। Window বন্ধ করলে app tray-তে চলে; **Stop and exit** করলে সার্ভার বন্ধ হয়। Auto-start Windows user sign-in করার পরে চলে। Printer যে Counter-এ লাগানো, সেখানেই printer নির্বাচন করতে হবে।

আগের MongoDB server configuration থাকলে সেটি চুপচাপ SQLite-তে বদলানো বা মুছে ফেলা হয় না। নতুন PC-তে fresh setup SQLite পাবে। বর্তমান টেস্টিংয়ে পুরোনো লোকাল data transfer বাদ দেওয়া হয়েছে। Optional encrypted backup-এর আগের সুবিধা রাখা আছে।

## Developer checks

Local SQLite uses WAL, FULL synchronous commits and serialized transactions. BSON encoding preserves dates, IDs and binary values for the existing cloud protocol. Each business mutation and its outbox pointer commit together. The existing Mongoose schemas, password hooks, API guards, counter leases and request reducers run over a local driver backed by the pinned Mingo query library. This is an adapter for this application's tested operations, not a general MongoDB-compatible database server.

The cloud entry continues to use MongoDB. The opt-in `dist/local-sqlite-server.js` entry installs the SQLite driver before loading models. SQLite files and private session configuration stay on the server PC; Windows DPAPI protects the manager's credentials.

Tests passed: 43 existing simple-app tests on SQLite; 43 on MongoDB; storage rollback/isolation/restart; fake-cloud offline login/order/payment, restart and mirror; remote Admin/password changes; original Admin login/menu; manager resume/startup, encrypted backup and current Electron Counter main/preload/SQLite with preview-only printing.

Build the API, prepare physical API production dependencies and the unchanged Admin standalone runtime, then run `node local-server/scripts/installer.cjs`. Dependency locks changed, so the old code-only `repack.cjs` shortcut must not be used. Use `node local-server/tests/sqlite.integration.cjs --manager`; `QA_PACKAGED_RUNTIME` can select the actual packaged resources for the same checks. QA creates independent databases and refuses occupied test ports. The live restaurant cloud is not contacted by these tests.
