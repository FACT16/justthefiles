// Agencies and topic collections. No document data here, so client components
// can import it without pulling the corpus into the browser bundle.

import type { Agency, AgencyCode, Collection } from "./types";

export const AGENCIES: Record<AgencyCode, Agency> = {
  CIA: { code: "CIA", name: "Central Intelligence Agency", short: "CIA" },
  FBI: { code: "FBI", name: "Federal Bureau of Investigation", short: "FBI" },
  NSA: { code: "NSA", name: "National Security Agency", short: "NSA" },
  DOD: { code: "DOD", name: "U.S. Department of Defense", short: "DoD" },
  DOJ: { code: "DOJ", name: "U.S. Department of Justice", short: "DOJ" },
  ODNI: { code: "ODNI", name: "Office of the Director of National Intelligence", short: "ODNI" },
  AARO: { code: "AARO", name: "All-domain Anomaly Resolution Office", short: "AARO" },
  NARA: { code: "NARA", name: "National Archives and Records Administration", short: "NARA" },
  STATE: { code: "STATE", name: "U.S. Department of State", short: "State Dept." },
  USAF: { code: "USAF", name: "United States Air Force", short: "USAF" },
  SENATE: { code: "SENATE", name: "United States Senate", short: "U.S. Senate" },
  COMMISSION: { code: "COMMISSION", name: "Independent Federal Commission", short: "Commission" },
  COURT: { code: "COURT", name: "U.S. Federal Courts", short: "U.S. Courts" },
  WH: { code: "WH", name: "The White House", short: "WH" },
  OTHER: { code: "OTHER", name: "U.S. Government", short: "GOV" },
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "latest",
    title: "Congressional & GPO Publications",
    blurb:
      "Committee reports, hearings, public laws, committee prints, and GAO reports as the U.S. Government Publishing Office adds them to the official record.",
    provenance: "Published by the U.S. Government Publishing Office (govinfo.gov). Checked four times a day.",
    overview: [
      "The Government Publishing Office adds new publications daily and also digitizes older ones, so this collection includes both current documents and historical volumes.",
    ],
    documentIds: [],
  },
  {
    slug: "epstein",
    title: "Epstein Case Records",
    blurb:
      "Records from the federal proceedings and releases concerning Jeffrey Epstein: court filings unsealed in Giuffre v. Maxwell, FBI records released under FOIA, and congressional publications that reference the case.",
    provenance:
      "Released by the U.S. District Court for the Southern District of New York (by court order, 2024), the FBI's FOIA reading room (2025), and the U.S. Government Publishing Office.",
    overview: [
      "The public record on Jeffrey Epstein comes from two main streams: civil litigation in federal court, and records released by the Department of Justice. The largest court tranche was unsealed in the Southern District of New York in the case Giuffre v. Maxwell beginning in January 2024.",
      "These materials are primary sources — depositions, exhibits, evidence logs, and court orders. Many entries are redacted to protect victims and uncharged third parties. Where a name appears, it does not by itself indicate wrongdoing.",
    ],
    documentIds: ["epstein-giuffre-maxwell-unsealed", "epstein-doj-phase-1"],
  },
  {
    slug: "uap",
    title: "UAP Records",
    blurb:
      "Official U.S. government records on unidentified anomalous phenomena: the National Archives' UAP Records Collection (RG 615), files released on war.gov/UFO, ODNI reports to Congress, and AARO's historical review.",
    provenance:
      "Released by the Department of War (PURSUE, war.gov/UFO), the National Archives (Record Group 615, under §§1841–1843 of the 2024 NDAA), ODNI, and AARO.",
    overview: [
      "Since 2021, the U.S. government has published an official record on unidentified anomalous phenomena. The Office of the Director of National Intelligence issued a preliminary assessment in June 2021 and annual reports thereafter. In 2024, the All-domain Anomaly Resolution Office published the first volume of a historical review covering 1945 to 2023, which found no empirical evidence of extraterrestrial technology.",
      "Two standing release channels now operate. Under the 2024 NDAA, federal agencies transfer their UAP records to the National Archives' UAP Records Collection (Record Group 615), released on a rolling basis since April 2025. And since May 8, 2026, the Department of War's PURSUE portal (war.gov/UFO) has published tranches of declassified documents, videos, audio, and images. Both channels are ingested automatically, so new files appear here as they are released.",
    ],
    documentIds: [
      "uap-pursue-program",
      "uap-nara-rg615",
      "uap-odni-prelim-2021",
      "uap-odni-annual-2022",
      "aaro-historical-record-v1",
      "roswell-case-closed",
    ],
  },
  {
    slug: "jfk",
    title: "JFK Assassination Records Collection",
    blurb:
      "The President John F. Kennedy Assassination Records Collection at the National Archives, including the 2025 release of previously withheld CIA and FBI files.",
    provenance:
      "Maintained and released by the National Archives under the President John F. Kennedy Assassination Records Collection Act of 1992. Releases listed here run from 2017 to the present.",
    overview: [
      "The JFK Assassination Records Collection is maintained by the National Archives under the JFK Records Act. A release in 2025 made public tens of thousands of pages previously withheld or redacted.",
      "The collection draws from the CIA, FBI, and State Department, and includes cables concerning Lee Harvey Oswald's reported activity in Mexico City in the weeks before the assassination. Individual files from the 2017–2025 releases are listed with the Archives' own metadata — title, agency, sender, recipient, and date — where it has been published.",
    ],
    documentIds: ["jfk-2025-release"],
  },
  {
    slug: "mkultra",
    title: "MKUltra Records",
    blurb:
      "Records of the CIA's MKUltra program: the 1977 Senate hearing record and the surviving subproject files released through the CIA's FOIA reading room.",
    provenance:
      "Released through the CIA FOIA Electronic Reading Room and the published record of the U.S. Senate. Surviving files date from 1953–1973.",
    overview: [
      "MKUltra was a CIA program researching behavioral modification, including chemical and biological materials. Most records were destroyed in 1973, but financial files discovered later allowed a partial reconstruction, examined in a 1977 Senate hearing.",
      "The surviving subproject files, released through the CIA's FOIA reading room, are largely administrative and accounting records and are heavily redacted.",
    ],
    documentIds: ["mkultra-senate-1977", "mkultra-subprojects-foia", "church-committee-report"],
  },
  {
    slug: "sept-11",
    title: "September 11 Records",
    blurb:
      "The 9/11 Commission's final report and related congressional records, including the section of the Joint Inquiry declassified in 2016.",
    provenance:
      "Published by the National Commission on Terrorist Attacks Upon the United States (2004) and the U.S. Government Publishing Office. Joint Inquiry section declassified 2016.",
    overview: [
      "The bipartisan 9/11 Commission published its final report in July 2004. A 28-page section of the earlier congressional Joint Inquiry, concerning possible foreign support for some hijackers, remained classified until 2016.",
      "Both are primary sources available in full. The Commission described its central finding as a 'failure of imagination' across the national security establishment.",
    ],
    documentIds: ["sept11-commission-report"],
  },
  {
    slug: "executive-orders",
    title: "Executive Orders & Presidential Documents",
    blurb:
      "Executive orders, proclamations, and presidential memoranda as published in the Federal Register, the official daily journal of the U.S. government.",
    provenance:
      "Published in the Federal Register by the Office of the Federal Register (NARA). Updated as new documents are published.",
    overview: [
      "Executive orders, proclamations, and memoranda are the President's direct instructions to the federal government. Each is published in the Federal Register — the official daily journal of the U.S. government — as it takes effect.",
      "This collection lists presidential documents as they are published, each linked to its Federal Register record.",
    ],
    documentIds: [],
  },
  {
    slug: "fbi-files",
    title: "FBI Records",
    blurb:
      "Federal Bureau of Investigation records released under FOIA and through the National Archives — investigative files, surveillance records, and closed-case documents.",
    provenance:
      "Released by the FBI through its FOIA reading room (The Vault) and the National Archives.",
    overview: [
      "The FBI has released large volumes of records through its FOIA program and the National Archives, covering historical investigations, domestic intelligence programs, and closed cases.",
      "These files range from field-office memoranda to surveillance summaries, and many are heavily redacted. Each links to the original release.",
    ],
    documentIds: [],
  },
  {
    slug: "watergate",
    title: "Watergate Records",
    blurb:
      "Records from the Watergate investigations — court proceedings, congressional inquiries, and archival releases.",
    provenance:
      "Released by the National Archives, the federal courts, and Congress. Investigation records span 1972–1975.",
    overview: [
      "The Watergate investigations produced an extensive documentary record: grand-jury materials, White House tape recordings and transcripts, and congressional investigation files.",
      "This collection gathers released Watergate-era records, each linked to its archival source.",
    ],
    documentIds: [],
  },
  {
    slug: "cold-war",
    title: "Cold War Records",
    blurb:
      "Declassified records of Cold War-era intelligence and foreign policy — agency histories, State Department volumes, and archival releases.",
    provenance:
      "Released by the CIA, the State Department's Office of the Historian (Foreign Relations of the United States), and the National Archives. Records span roughly 1945–1991.",
    overview: [
      "Decades of declassification have opened much of the Cold War record: intelligence assessments, covert action records, and the policy deliberations behind them.",
      "This collection draws together those released records — CIA histories, State Department volumes, and archival releases — each linked to its source.",
    ],
    documentIds: [],
  },
  {
    slug: "history",
    title: "Historical Releases",
    blurb:
      "Declassified historical collections — the Pentagon Papers, the CIA's 'Family Jewels,' the Church Committee report, FRUS: Iran 1951–1954, and the FBI's 2025 release of its files on Dr. Martin Luther King Jr.",
    provenance:
      "Released by the National Archives, the CIA FOIA reading room, the U.S. Senate, the State Department's Office of the Historian, and the FBI.",
    overview: [
      "This collection gathers declassified records that are frequently cited in the historical literature: the Defense Department's Vietnam study (the Pentagon Papers), the CIA's 1973 'Family Jewels' compilation, and the Church Committee's 1976 report on intelligence activities.",
      "It also includes the State Department's Foreign Relations of the United States volume documenting the 1953 coup in Iran, and the FBI surveillance files on Dr. Martin Luther King Jr. released through the National Archives in 2025.",
    ],
    documentIds: [
      "pentagon-papers",
      "cia-family-jewels",
      "church-committee-report",
      "frus-iran-1953",
      "cointelpro-mlk-2025",
    ],
  },
  {
    slug: "rfk-mlk",
    title: "RFK & MLK Assassination Records",
    blurb:
      "Files on the assassinations of Senator Robert F. Kennedy and the Rev. Dr. Martin Luther King Jr., released by the National Archives in 2025 under Executive Order 14176, listed file by file.",
    provenance:
      "Released by the National Archives between April and July 2025 under Executive Order 14176 (January 23, 2025).",
    overview: [
      "Executive Order 14176 directed the release of federal records on the assassinations of Senator Robert F. Kennedy and the Rev. Dr. Martin Luther King Jr. The National Archives posted the Kennedy files in April, May, and June 2025 and the King files on July 21, 2025.",
      "Each released PDF is listed here individually under the file name the Archives gave it. Most are scans of FBI case files, so they can be found by file number and name rather than by the words on the page.",
    ],
    documentIds: ["cointelpro-mlk-2025"],
  },
  {
    slug: "surveillance",
    title: "Intelligence & Surveillance Oversight",
    blurb:
      "Congressional reports, hearings, and statutes concerning the Foreign Intelligence Surveillance Act and oversight of federal surveillance.",
    provenance: "Published by the U.S. Government Publishing Office and held by the National Archives.",
    overview: [
      "The Foreign Intelligence Surveillance Act of 1978 governs electronic surveillance for foreign intelligence purposes. Section 702 was added in 2008. This collection lists official publications concerning the Act and its oversight.",
    ],
    documentIds: ["church-committee-report"],
  },
  {
    slug: "iran-contra",
    title: "Iran-Contra Records",
    blurb: "Official records concerning the Iran-Contra affair and the investigations that followed.",
    provenance: "Published by the U.S. Government Publishing Office and held by the National Archives.",
    overview: [
      "Congress and an independent counsel investigated the sale of arms to Iran and the diversion of proceeds to the Nicaraguan Contras. This collection lists the official publications and archival records that concern those events.",
    ],
    documentIds: [],
  },
  {
    slug: "vietnam",
    title: "Vietnam War Records",
    blurb: "Official records concerning the Vietnam War, including the Pentagon Papers.",
    provenance: "Published by the U.S. Government Publishing Office and held by the National Archives.",
    overview: [
      "This collection lists congressional and archival records concerning U.S. involvement in Vietnam, along with the Defense Department study known as the Pentagon Papers, released in full by the National Archives in 2011.",
    ],
    documentIds: ["pentagon-papers"],
  },
  {
    slug: "iraq-afghanistan",
    title: "Iraq & Afghanistan Records",
    blurb: "Official records concerning the wars in Iraq and Afghanistan, including oversight and reconstruction reporting.",
    provenance: "Published by the U.S. Government Publishing Office and held by the National Archives.",
    overview: [
      "This collection lists hearings, reports, and archival records concerning U.S. operations in Iraq and Afghanistan and the oversight of reconstruction spending.",
    ],
    documentIds: [],
  },
  {
    slug: "covid-19",
    title: "COVID-19 Records",
    blurb: "Official records concerning the COVID-19 pandemic, the federal response, and inquiries into its origins.",
    provenance: "Published by the U.S. Government Publishing Office and held by the National Archives.",
    overview: [
      "This collection lists congressional hearings, reports, and other official publications concerning the COVID-19 pandemic.",
    ],
    documentIds: [],
  },
  {
    slug: "court-opinions",
    title: "Federal Court Opinions",
    blurb: "Opinions issued by U.S. district, bankruptcy, and appellate courts, as published on GovInfo.",
    provenance:
      "Issued by the federal courts and published by the U.S. Government Publishing Office through the United States Courts Opinions collection.",
    overview: [
      "Participating federal courts publish their opinions through GovInfo. New opinions are added as they are posted.",
    ],
    documentIds: [],
  },
];
