import { PRIVACY_AS_OF, RESEARCH_CLAUSE_FROM } from "../privacyDates"
import type { PrivacyContent } from "./types"

export const content: PrivacyContent = {
    eyebrow: "Privacy",
    title: "Privacy Policy",
    subtitle: `This page describes the current technical status of Classperiment as of ${PRIVACY_AS_OF.en}.`,
    updatedLabel: "Last updated",
    updatedValue: PRIVACY_AS_OF.en,
    controllerLabel: "Controller",
    controllerLines: [
        "Dr. Marian Sauter",
        "Albert-Einstein-Allee 43",
        "89081 Ulm",
        "marian.sauter@uni-ulm.de",
        "+49 (0)731 50 31155"
    ],
    hostingLabel: "Hosting",
    hostingValue: "Hosted on a virtual server of netcup GmbH (Karlsruhe, Germany) in a German data centre since September 2026; before that, the service ran on bwCloud (Baden-Württemberg university cloud).",
    rightsContactLabel: "Privacy contact",
    rightsContactValue: "For privacy-related requests, please use the controller contact details listed above.",
    sections: [
        {
            title: "1. Overview",
            paragraphs: [
                "Classperiment is a browser-based teaching application for running short classroom experiments. Students can join a classroom session with a session code, complete a task on their own device, review a local result page, and optionally share a pseudonymous summary with the instructor dashboard.",
                "This privacy policy reflects the application's current implementation status. It is intentionally written to match the system as it works today, including browser-side storage, optional summary submission, and instructor live updates."
            ]
        },
        {
            title: "2. Controller",
            paragraphs: [
                "The controller for the processing described on this page is currently Dr. Marian Sauter, at the contact details given above.",
                "The fact that the service is hosted with netcup does not by itself determine who the controller is. Hosting concerns technical infrastructure; the controller is the person or entity deciding the purposes and means of the processing. The controller is therefore stated personally."
            ]
        },
        {
            title: "3. What data is processed when the website is accessed",
            paragraphs: [
                "When this website is accessed, technically necessary connection data is processed. Depending on the web server, reverse proxy, and server configuration, this can include IP address, date and time of access, requested URL, browser and protocol information, referrer information, and server log data.",
                "These data are processed in order to deliver the website, keep the service stable, and defend against misuse or attacks. Web server logs are rotated daily and deleted after 14 days; application logs are kept in the system journal, which is capped at 200 MB and overwrites the oldest entries (see section 14). The application logs record the time and kind of an operation, the session code and, for a submission, the first eight characters of the client ID, but no results. The journal is limited by size, not by time; at present it reaches back about three weeks.",
                "The operator also keeps anonymous, aggregated usage statistics with one record per classroom session. It contains: the times the session was created, started and ended, truncated to the minute; counts (students who joined, started and finished, and submissions excluded from the analysis); the task, its version and the number of practice trials; the app version; the language of the instructor interface; a coarse country code of the instructor and the number of joins per student country; whether the class result was published; from 5 persons with an evaluable result the class values of the session: the task settings, the central result of the whole class with its uncertainty range, and the mean, spread and number of persons per condition, where values that rest on fewer than 5 persons are not included; from 10 persons, for tasks in testing, also whether the central result lay in the expected direction. The country is derived from the network address at the moment a session is created or joined; the address is neither stored nor logged in the process. When a session is created, the server also forms a hash of the address to limit the number of sessions per network that have not been started yet; it is held in memory only and is neither stored nor logged. The records contain no session codes, no device identifiers and no individual-level personal data, and only the operator can access them (legal basis: legitimate interest in evaluating and reporting on the use of the service and in its scientific evaluation, Art. 6(1)(f) GDPR).",
                `The operator may evaluate class values from sessions with at least 5 students with an evaluable result in anonymised form for research and use them in scholarly publications, even if the instructor has not published the session. Only summary class values are used for this: task, version and settings, month, country, number of persons, and means and spreads per condition. Individual results, session codes and institution names are never part of it. In publications these values appear only pooled across several classes; a single class with fewer than 10 persons is not shown on its own. This applies to sessions created from ${RESEARCH_CLAUSE_FROM.en} onwards.`,
                "For usage analysis, the operator runs a self-hosted instance of the open-source software Umami on the same server (stats.classperiment.com). It records page views and a few technical events at phase boundaries (for example: consent given, practice completed, task completed, summary submitted, task started in the task catalogue, session created or started by an instructor, feedback sent, class result published, CSV file or own result downloaded, link for a partner session opened, news card opened, video started or played to the end). An event carries at most the task name, the feedback category, or the video name and the language. Recorded with each are the page path and page title without session codes or query parameters (only campaign tags such as utm_source and ref from links in the operator's own announcements are kept), the referring page, the language, browser and device type, screen size, and the country, region and city derived from the IP address. Umami sets no cookies and stores nothing in the browser; visits are counted by a hash of IP address and browser signature that changes at the start of each calendar month. Within a month a device can be recognised by it, beyond the month it cannot; the IP address itself is not stored. Browsers with the Do Not Track setting enabled are not counted. Analytics data never contain task results, answers to the optional questions, session codes, or names (legal basis: legitimate interest in understanding and reporting on the use of the service, Art. 6(1)(f) GDPR).",
                "The start page and the pages for instructors (/teach and /tutorials) contain videos: a short overview and tutorials. The video files, preview images, captions and chapter markers are delivered by the operator's own server and played with the video player built into the browser; no third-party player and no external video platform is embedded, so no data are transmitted to third parties when a video is played. Retrieving these files involves the same connection data as any other request to this website (see the first two paragraphs of this section)."
            ]
        },
        {
            title: "4. Cookies and browser-side storage",
            paragraphs: [
                "The application currently uses a technically necessary locale cookie named cognimize_locale to remember the selected language.",
                "In addition, the application stores state locally in the browser. This local storage currently includes a pseudonymous client ID, the current session code, whether participation consent was confirmed, whether summary sharing is enabled, an optional self-chosen display pseudonym (kept on the device only, never transmitted), where given, the voluntary answers to the optional questions (kept on the device to prefill them in a later session), the current task configuration, local result data, and, where applicable, a queued summary payload for later retry if transmission fails. In addition: dismissed hints, the assigned version of the task, the completion link once a summary has been accepted and, if sharing was stopped and the server has not yet confirmed the deletion, a marker for that. The browser tab's storage also holds the interim state of a running task, for three tasks including answers already given; it ends with the tab.",
                "For some tasks, the browser also keeps a marker per session that the task has already been started on this device. It serves only to recognise a repeated run, contains no answers (only the task, the session code and the session's current run, a test note for the instructor's test run, and the time it was set) and is removed together with the site data; markers older than seven days are deleted when a new marker is set. For some tasks whose material should not be seen twice (six at present, among them “Judging statements”), the marker refers to the version of the material instead of the session. It also applies outside a classroom session, including the task catalogue, and expires after one year. Whether the device already knew the material becomes part of the summary (section 7).",
                "For instructors, the browser additionally stores the per-session instructor key (required for session controls), the task and creation time of that session (for the list of sessions on this device) and, after publishing, a publication management token (required to update or retract the published aggregate) together with the country, institution and label of that publication, for the list of your own publications on this device."
            ],
            bullets: [
                "Language preference cookie: cognimize_locale",
                "Local browser storage for session continuity and task results",
                "Queued local retry storage for optional summary submission",
                "Usage analytics (Umami): no cookies, no browser storage"
            ]
        },
        {
            title: "5. Student participation in a classroom session",
            paragraphs: [
                "Students join a classroom session by entering or opening a six-character session code. When a session code is checked, the server processes the code and returns the current task configuration and session state if the session exists.",
                "Once participation consent has been confirmed, the device reports the join to the server (session code and pseudonymous client ID), regardless of the summary-sharing setting; each device is counted once per session. The client ID is generated at random in the browser on the first visit and is the same for all sessions of this browser until the website data are deleted. If summary sharing is enabled, the start of the task is reported in the same way. The server uses these reports for the dashboard counters “joined” and “started” and keeps the client IDs for this purpose until the session is reset or removed (see section 14). For a task that runs in several versions (a random assignment to one version, or a balanced order of its material), the device asks the server for its version when the task starts, regardless of the summary-sharing setting; the server keeps the assigned version with the client ID for the same time, so the device keeps the same version after a reload. The join and start reports also carry the device class (laptop/desktop, smartphone, tablet or unknown), derived from the browser's device description, the number of touch points and the screen size; the server keeps it with the client ID for the same time, so the instructor can view the class results combined or by device class.",
                "The service does not currently require students to create an account or provide a name or email address in order to participate."
            ]
        },
        {
            title: "6. Local task execution and local result data",
            paragraphs: [
                "The experimental task itself is currently executed primarily in the student's browser. Trial-level result data are stored locally on the device and are shown again on the local result page if the session is resumed on the same device. They leave the device only as part of the summary described in section 7.",
                "The current implementation is therefore data-minimised, but not fully anonymous in the strict legal sense, because browser-side identifiers, connection data, and technical metadata are still involved."
            ]
        },
        {
            title: "7. Optional summary submission to the instructor dashboard",
            paragraphs: [
                "After the task is completed, the application can submit a summary payload to the server for classroom aggregation. In the current implementation, this may include the session code, pseudonymous client ID, task name and version, a summary ID, the results of the task (see the next paragraph), quality indicators, user-agent information, viewport width and height, the device class and a timestamp.",
                "How detailed the summary is depends on the task. It always contains the person's scores, for example mean reaction times and hit rates. For many tasks it also contains the course of the task in condensed form: for each trial the stimulus shown as a short code, the answer given, whether it was correct, and the reaction time. For tasks with individual judgements or decisions it contains these answers themselves, for example estimates, a price that was typed in or options that were chosen. Words typed freely are not transmitted verbatim. The complete local data set of the task stays on the device.",
                "For some tasks, the summary also contains the answer to a short question at the end of the task (for example, in which part of the screen the student thinks the target appeared most often, whether that was correct, and how sure the student was), display and input measures such as the drawn stimulus size, the screen refresh interval and whether the keyboard or the on-screen buttons were used, and whether the task had already been started or completed earlier on the device (detected by the marker in the browser's storage described in section 4).",
                "The submitted summary is used to compute classroom aggregates and instructor-facing presenter views. Instructors holding the session's instructor key also see the summary values of individual submissions without names and can export them as a CSV file: one row per submission with a sequential pseudonym (P001, P002, …), timestamp, summary metrics, quality indicators, the device class, the language of the page and of the task material, and the task, its version and the session's settings, without client ID, user agent and demographic answers. The CSV file contains the summary in full, including the course per trial and individual answers where the task transmits them. For some tasks this includes display details: window size, pixel density and zoom level.",
                "If the instructor enabled the optional demographic questions for a session, the summary may additionally contain the participant's voluntary answers (age group, and whether the teaching language is the participant's first language). These questions can always be skipped, and the answers only ever leave the live session as anonymous group counts.",
                "Sharing can be stopped on the result page at any time. The server then deletes this device's summary from the session; it no longer counts in the class result and appears in no CSV file exported afterwards. That the device joined and started the task remains as a count (section 5). A CSV file the instructor exported before, and a class aggregate published before, do not change as a result. If the session has already been removed (section 14), the summary has been deleted with it.",
                "A session can have a completion link set by the instructor (for example for a paid online study). The result page then shows a button to an external site once the student's summary has been accepted by the server. Following the button takes the student to that site, which processes data under its own privacy policy. Classperiment appends nothing to the link and sends nothing about the student to that site; the browser is also instructed not to pass on the address of the result page (no referrer). The same applies to a feedback link that the instructor can set for the session and that the result page then shows."
            ],
            bullets: [
                "Session code",
                "Pseudonymous client ID",
                "Task name and task version",
                "Task scores, for many tasks the course per trial or the individual answers, and quality indicators",
                "For some tasks: answer to a short final question, display and input measures, and earlier starts of the task on this device",
                "User agent",
                "Viewport width and height",
                "Device class (laptop/desktop, smartphone, tablet or unknown), derived from the browser's device description, the number of touch points and the screen size",
                "Submission timestamp",
                "Voluntary demographic answers (age group, first-language match) — only if the instructor enabled these optional questions"
            ]
        },
        {
            title: "8. Publishing of class aggregates (Global Highscore)",
            paragraphs: [
                "A session's class-level aggregate can appear on a public comparison page. There are two ways. First: when a session is created, the option “Publish the class result anonymously” is pre-selected, and the instructor can switch it off there or later in the dashboard. If it stays on, the server publishes the aggregate as soon as the instructor ends the session, otherwise when the session expires. This requires that at least 10 students shared an evaluable result and that an automatic check finds nothing conspicuous in the data. Such an entry is listed as “Anonymous class”, names no institution and no session label, shows only the month as its time, and contains no demographic counts; the country comes from the instructor's country code (section 3); if fewer than half of the class joined from that country, or if it cannot be determined, the entry says “International” instead. Second: instructors can explicitly publish the aggregate themselves and state country, institution and a session label.",
                "A published entry contains the task name and the task version, the country, the time of publication, the number of participants, the task settings of this session, aggregated class statistics with the main value of the class and, where applicable, the link to a partner session; when published explicitly, also the institution name and an optional session label. Means, shares and differences that rest on fewer than 5 persons are not included. It never contains individual results, client IDs, or any other per-student data.",
                "Publishing requires a minimum of 10 participating students per session, so that published aggregates cannot be traced back to individual participants; the participant count is always displayed alongside each published entry. Published entries are stored in a database on the server in Germany and remain publicly visible until the publishing instructor retracts them or the operator removes them. The instructor can retract an automatically created entry in the session's dashboard or add their institution to it, and after the session has expired through the link the dashboard shows for this.",
                "If the instructor enabled the optional demographic questions, a published entry may additionally include anonymous group counts per age band and per language answer — never individual answers. The counts for a question are only included if at least 10 students actually answered it; “prefer not to say” does not count as an answer and is not published. An age group chosen by fewer than 3 students is merged with the neighbouring age group, and the language question is left out if one of its answers was chosen by fewer than 3 students. Below these thresholds the counts remain inside the live session and are never published."
            ]
        },
        {
            title: "9. Instructor dashboard and real-time updates",
            paragraphs: [
                "The instructor dashboard displays session status, participant count, aggregated summary statistics, presentation plots, and diagnostic indicators. In the current implementation, live dashboard refreshes are delivered through a WebSocket connection.",
                "For this purpose, the server processes session metadata and dashboard subscription data and pushes aggregate updates to connected instructor clients.",
                "Class results on the dashboard, including the values of individual participants, are delivered only to a dashboard that holds the session's instructor key: the device that created the session, or one on which the backup code was entered. A device that only knows the session code receives the session status and the counters (joined, started, finished). Once the instructor has revealed the results, such a device additionally receives, for the “You and your class” view on the result page, the number of shared results and, from 5 scored results onwards, the class median and the distribution in value ranges (count per range). The ranges begin and end at round numbers, not at the smallest and largest value of the class. For tasks with several versions or subgroups, each group adds its number of persons and, from 5 persons in the group, its mean or share and differences between groups. Which value belongs to which person cannot be seen from this. With an odd number of results, however, the median is the value of an unnamed person, and if a single result arrives after the release, its value can be narrowed down from the change."
            ]
        },
        {
            title: "10. Feedback form and semester update",
            paragraphs: [
                "The application offers a voluntary feedback form, reachable from the page footer, the result page and the instructor dashboard, for reporting problems, suggesting improvements or leaving other comments. Nobody has to use it; participation in a classroom session does not depend on it.",
                "When an entry is submitted, the server stores the chosen category (bug, idea, other), the entered text, the optional email address, the path of the page the form was opened from (session codes are replaced by a placeholder before submission and query parameters are not transmitted), the interface language, the app version, the browser (user agent), the size of the browser window and whether the device is a touch device. No IP address and no session code are stored with the entry. To limit misuse, the server counts submissions per client for 10 minutes using a hashed value that is held only in working memory and is neither stored nor logged.",
                "The entries are used to improve the service and, if an email address was given, to answer the person who sent the feedback. The email address is requested only for this purpose and is not used for anything else.",
                "Legal basis: legitimate interest in maintaining and improving the service, Art. 6(1)(f) GDPR. For the optional email address the legal basis is consent (Art. 6(1)(a) GDPR), which is given by entering the address and can be withdrawn at any time with effect for the future via the controller contact details above.",
                "Entries are kept until the operator has processed them and deletes them, at most 24 months after submission. The operator can be notified of a new entry by a push notification (currently via the service ntfy.sh). That notification contains only the category of the entry — never the text and never the email address — so no personal data leave the server through this channel. The form sets no cookies and stores nothing in the browser.",
                "Anyone who would like to receive the semester update sends the operator an email; the link on the news page only opens your own email program, and nothing is entered or stored on the website itself. The operator uses the sender's address solely to send the semester update: one short email before each semester starts, that is, twice a year. The legal basis is consent (Art. 6(1)(a) GDPR). It can be withdrawn at any time with an informal email to the operator; the address is then no longer used and the request is deleted."
            ]
        },
        {
            title: "11. Purposes of processing",
            bullets: [
                "Providing the website and maintaining secure operation",
                "Enabling classroom sessions and task delivery",
                "Running browser-based experiments on the participant device",
                "Optionally transmitting summary data to the instructor dashboard",
                "Displaying live classroom aggregates and diagnostics",
                "Publishing anonymous class aggregates on the comparison page",
                "Scientific evaluation of anonymous class values",
                "Recovering local session state after interruption",
                "Detecting errors, misuse, and integrity problems",
                "Receiving voluntary feedback and, where an email address was given, answering it"
            ]
        },
        {
            title: "12. Legal bases",
            paragraphs: [
                "To the extent technically necessary data are processed to provide and secure the website, processing is currently based on Art. 6(1)(f) GDPR or, where a public-institution context applies, potentially Art. 6(1)(e) GDPR.",
                "Storage of technically necessary information on the end device or access to such information is currently intended to rely on the rules for necessary storage/access operations, in particular Section 25(2) No. 2 TDDDG, where applicable.",
                "Where summary sharing is offered as an optional participant choice, the current draft assumes Art. 6(1)(a) GDPR as the legal basis for that optional transmission.",
                "The sharing checkbox is currently presented pre-selected on the consent screen. It is visible directly on that screen and can be unticked with a single tap before continuing; sharing can also be switched on or stopped later on the result page; when it is stopped, the server deletes this device's summary (section 7). Participation consent itself is a separate checkbox that is never pre-selected and must always be actively ticked.",
                "Whether a pre-selected sharing checkbox satisfies the consent requirements of Art. 6(1)(a) GDPR (see CJEU C-673/17, Planet49) is currently the subject of an external legal review. This section will be updated once that review is concluded."
            ]
        },
        {
            title: "13. Recipients",
            paragraphs: [
                "Depending on the deployment setup, recipients can include the controller, technical administrators, hosting infrastructure involved in operating the service, and instructors viewing or exporting classroom aggregates and the pseudonymous summaries of their own session.",
                "The service uses no advertising trackers and no external marketing analytics. Usage analytics run self-hosted on the operator's own server (see section 3). Of the analytics data, only daily totals leave the server, in the nightly summary to the operator (next paragraph).",
                "Every night the operator has a summary of the previous day sent to his own account via the messenger service Telegram. It contains counts of the service (for example sessions and participants), the visitor numbers of the usage analytics as daily totals with the most frequent country, the names of tasks in testing with their counts and, for each new publication, the task, the number of participants and the identifier of the entry. It contains no results of individual persons, no session codes, no feedback text, no email addresses and nothing that instructors typed in, that is, neither institution nor session label. The server also keeps the text of each of these summaries in a log file; older summaries still name the institution and session label of new publications there. A new feedback entry also triggers a push notification via the service ntfy.sh that names only the category (section 10)."
            ]
        },
        {
            title: "14. Storage duration",
            paragraphs: [
                "Local browser storage remains on the device until it is overwritten, discarded, or deleted by the user or browser settings.",
                "Server-side data for live sessions (session metadata, instructor keys, the client IDs of the devices that joined and started with their assigned version and device class, submitted summaries including repeated submissions and, where given, the voluntary demographic answers, and the usage statistics records of these sessions) is held in the server's working memory and periodically snapshotted to disk on the server so that sessions can survive a server restart. The snapshot contains the same data as the live session state and is subject to the same retention. Sessions are removed automatically: ended sessions approximately 12 hours after they were ended, sessions in the waiting room (never started, or reset and not started again) approximately 36 hours after creation, and running sessions that were never ended approximately 24 hours after their start. Instructors can also reset or delete a session earlier. Before a software update the operator may save a copy of the snapshot on the server; such a copy is deleted after about 36 hours.",
                "Published class aggregates (see section 8) are stored permanently. They are kept in a database on the server, contain no individual-level data, and are covered by daily backups. A retracted entry is no longer displayed or delivered; it stays in the database until the operator deletes it. The records of the usage statistic (see section 3) are also stored permanently; they contain no individual-level data.",
                "Feedback entries (see section 10) are deleted by the operator once they have been processed, at the latest 24 months after submission, and are part of the daily database backup until then.",
                "The application's database is backed up every night. The backups are kept for 14 days: on the server and, encrypted, on a storage system of Hetzner Online GmbH (Gunzenhausen, Germany) in a German data centre. Only the operator holds the key needed to read them. Before a software update the operator also places a dump of the database on the server. The 14-day period does not apply to these dumps at present: they stay on the server until the operator deletes them. A published class aggregate or a feedback entry that the operator deletes can therefore remain in a backup for up to 14 more days, and beyond that in such a dump. Data of live sessions are not part of these backups.",
                "Web server logs (IP address, time, requested URL, browser information) are rotated daily and deleted after 14 days. Application logs in the system journal are capped at 200 MB; older entries are overwritten automatically. The application logs record the time and kind of an operation, the session code and, for a submission, the first eight characters of the client ID, but no results. The journal is limited by size, not by time; at present it reaches back about three weeks.",
                "Usage analytics data (see section 3) are kept without a time limit. One record is stored per visit, with an identifier formed from the monthly rotating hash described in section 3, and with country, region and city; IP addresses are not stored. The data are backed up on the server every night and the backups are kept for 14 days; they are not transferred to Hetzner."
            ]
        },
        {
            title: "15. International transfers",
            paragraphs: [
                "The application runs on netcup infrastructure in Germany; encrypted backup copies of the database are kept at Hetzner in Germany. Two notifications to the operator pass through services whose servers may be located outside the European Union: the nightly summary via Telegram and the feedback notification via ntfy.sh (section 13). Neither contains data of students or the content of feedback entries. No other transfer to third countries is intended."
            ]
        },
        {
            title: "16. Your rights",
            paragraphs: [
                "You have the rights provided by the GDPR, subject to the applicable legal conditions. These include the right of access, rectification, erasure, restriction of processing, objection, withdrawal of consent for future processing where consent is relied upon, data portability where applicable, and the right to lodge a complaint with a supervisory authority. Consent to sharing the summary can be withdrawn directly on the result page (section 7).",
                "Because the service currently works largely with pseudonymous technical identifiers rather than directly named accounts, additional information may be required to match a request to a specific session or summary."
            ]
        },
        {
            title: "17. Changes to this policy",
            paragraphs: [
                "This privacy policy may be updated if the technical implementation, hosting setup, security architecture, or legal assessment changes. The version published on this page is the version that applies to the current website state."
            ]
        }
    ]
}
