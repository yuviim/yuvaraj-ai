import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RelatedContent, PROJECTS } from "@/components/RelatedContent";

export const metadata: Metadata = {
  title: "Convoy — Fleet Re-Optimization on Exasol Personal | Yuvaraj",
  description:
    "A local-first fleet re-optimization demo: live MongoDB-to-Exasol federation, an in-database re-optimization UDF, an XGBoost demand model, and a schema-scaffolded analytics dashboard \u2014 no cloud account required.",
  openGraph: {
    title: "Convoy \u2014 Fleet Re-Optimization on Exasol Personal",
    description:
      "Live vehicle federation, in-database re-optimization, and demand forecasting \u2014 built solo, running entirely locally.",
    images: ["/og-image.png"],
  },
};

const capabilities = [
  { t: "Local-First Database", d: "Runs entirely on Exasol Personal \u2014 no cloud account, no BucketFS, nothing to provision." },
  { t: "Live MongoDB Federation", d: "Vehicle position lives in MongoDB and is federated into Exasol through a Virtual Schema, not copied or synced." },
  { t: "In-Database Re-Optimization", d: "Closing a road calls a real Python UDF inside Exasol \u2014 a genuine recompute, not a canned response." },
  { t: "ML Demand Forecasting", d: "An XGBoost model trained on real NYC TLC trip data predicts rides/hour per zone." },
  { t: "Live Map & Routing", d: "Leaflet frontend with actual OSRM road-following routes for every reassigned vehicle." },
  { t: "Schema-Scaffolded Dashboard", d: "A dash-server analytics app introspected from the live schema, then hand-finished with real KPIs and insights." },
];

const decisions = [
  {
    t: "Hungarian algorithm over OR-Tools \u2014 a constraint, not a preference",
    d: "The stock Python 3.12 Script Language Container that ships with Exasol Personal doesn't include OR-Tools, and Personal has no BucketFS to upload a custom one. scipy.optimize.linear_sum_assignment does the same assignment job within that real constraint.",
  },
  {
    t: "MongoDB as the source of truth for position, not Exasol",
    d: "Vehicle telematics update every few seconds. Rather than writing that churn into Exasol directly, MongoDB owns live position and Exasol reads it through a Virtual Schema \u2014 the analytical database stays analytical.",
  },
  {
    t: "Recompute time is only ever persisted once",
    d: "Each /disrupt call writes its recompute_seconds to CONVOY.RUNS. That's the only place that number is stored \u2014 outside the API response itself, there's no second copy anywhere in the system.",
  },
  {
    t: "Dashboard generated, then hand-finished, not fully automated",
    d: "The analytics tab started from app_scaffold_from_schema introspecting CONVOY.ASSIGNMENTS, then was hand-written from there \u2014 the scaffold set the shape, it didn't ship as the final product.",
  },
];

function ArchitectureDiagram() {
  const cardStyle = { fill: "#fff", stroke: "#E3DFD3" };
  const titleStyle = { fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 700, fontSize: 15, fill: "#111827" };
  const subStyle = { fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fill: "#6B7280" };

  return (
    <svg viewBox="0 0 1000 510" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", maxWidth: "1000px", display: "block", margin: "0 auto" }}>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#B45F00" />
        </marker>
      </defs>

      {/* Left column */}
      <rect x="40" y="40" width="220" height="72" rx="10" style={cardStyle} />
      <text x="150" y="70" textAnchor="middle" style={titleStyle}>Leaflet Frontend</text>
      <text x="150" y="90" textAnchor="middle" style={subStyle}>OSRM road-following routes</text>

      <rect x="40" y="214" width="220" height="72" rx="10" style={cardStyle} />
      <text x="150" y="244" textAnchor="middle" style={titleStyle}>FastAPI</text>
      <text x="150" y="264" textAnchor="middle" style={subStyle}>main.py</text>

      <rect x="40" y="388" width="220" height="72" rx="10" style={cardStyle} />
      <text x="150" y="418" textAnchor="middle" style={titleStyle}>XGBoost Model</text>
      <text x="150" y="438" textAnchor="middle" style={subStyle}>demand per zone</text>

      {/* Center: Exasol Personal */}
      <rect x="370" y="150" width="260" height="200" rx="14" fill="#FFF7EC" stroke="#FFD699" strokeWidth="1.5" />
      <text x="500" y="184" textAnchor="middle" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="700" fontSize="17" fill="#B45F00">Exasol Personal</text>
      <text x="500" y="204" textAnchor="middle" style={subStyle} fill="#8A5C1E">local &middot; no cloud account</text>

      <rect x="390" y="222" width="220" height="46" rx="8" fill="#fff" stroke="#FFD699" />
      <text x="500" y="250" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontWeight={600} fontSize="12" fill="#374151">REOPTIMIZE_FLEET UDF</text>

      <rect x="390" y="280" width="220" height="46" rx="8" fill="#fff" stroke="#FFD699" />
      <text x="500" y="308" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="11.5" fill="#374151">CONVOY.RUNS / ASSIGNMENTS</text>

      {/* Right column */}
      <rect x="740" y="40" width="220" height="72" rx="10" style={cardStyle} />
      <text x="850" y="70" textAnchor="middle" style={titleStyle}>MongoDB</text>
      <text x="850" y="90" textAnchor="middle" style={subStyle}>convoy.vehicles &mdash; live position</text>

      <rect x="740" y="214" width="220" height="72" rx="10" style={cardStyle} />
      <text x="850" y="244" textAnchor="middle" style={titleStyle}>Virtual Schema</text>
      <text x="850" y="264" textAnchor="middle" style={subStyle}>exasol-mongodb-vs (Rust UDF)</text>

      <rect x="740" y="388" width="220" height="72" rx="10" style={cardStyle} />
      <text x="850" y="418" textAnchor="middle" style={titleStyle}>dash-server</text>
      <text x="850" y="438" textAnchor="middle" style={subStyle}>analytics dashboard</text>

      {/* Connectors */}
      {/* Frontend -> FastAPI */}
      <path d="M150,112 V214" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />
      {/* XGBoost -> FastAPI (elbow) */}
      <path d="M260,424 H310 V270 H260" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />
      {/* FastAPI -> Exasol */}
      <path d="M260,245 H370" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />
      {/* MongoDB -> Virtual Schema */}
      <path d="M850,112 V214" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />
      {/* Virtual Schema -> Exasol */}
      <path d="M740,245 H630" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />
      {/* Exasol -> dash-server */}
      <path d="M630,303 H690 V424 H740" stroke="#B45F00" strokeWidth="1.6" fill="none" markerEnd="url(#arrow)" />

      <text x="500" y="465" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="11.5" fill="#9AA3B2">
        Frontend &amp; demand model feed the API &rarr; API calls the UDF
      </text>
      <text x="500" y="486" textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="11.5" fill="#9AA3B2">
        Exasol reads live position from Mongo via Virtual Schema &rarr; dashboard reads Exasol tables directly
      </text>
    </svg>
  );
}

function VideoEmbed() {
  return (
    <figure style={{ margin: 0, padding: 0 }}>
      <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: "0" }}>
        <iframe
          src="https://www.youtube.com/embed/M8TyGZJfQsc"
          title="Convoy — live demo"
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <figcaption style={{ fontSize: "12px", color: "#9AA3B2", marginTop: "10px", textAlign: "center" }}>
        Live demo &mdash; demand prediction and road-closure re-optimization, end to end
      </figcaption>
    </figure>
  );
}

export default function ConvoyPage() {
  return (
    <div>
      <SiteHeader active="independent-projects" />
      <main className="wrap" style={{ paddingTop: "48px", paddingBottom: "72px" }}>
        {/* HERO */}
        <div style={{ maxWidth: "760px", marginBottom: "32px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            padding: "7px 14px", borderRadius: "0", marginBottom: "18px",
            background: "#0E1B33", border: "1px solid #0E9F6E",
          }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#0E9F6E" }} />
            <span className="mono" style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.06em", color: "#3DDC97", textTransform: "uppercase" }}>
              Local-First &middot; No Cloud Account Required
            </span>
          </div>
          <div className="eyebrow">Independent Build &middot; Data Federation</div>
          <h1 style={{ marginBottom: "14px" }}>Convoy &mdash; Fleet Re-Optimization on Exasol Personal</h1>
          <p style={{ color: "#6B7280", fontSize: "15px", lineHeight: 1.7, marginBottom: "22px" }}>
            A fleet re-optimization demo built entirely on the local, no-cloud Exasol Personal Local Starter Kit.
            Closing a road triggers a real in-database re-optimization UDF; a trained demand model predicts ride
            demand per zone and drives proactive rebalancing; live vehicle telematics come from MongoDB through
            an Exasol Virtual Schema.
          </p>

          <div style={{ marginBottom: "22px" }}>
            <div className="mono" style={{ fontSize: "10.5px", fontWeight: 700, color: "#0B7A54", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "10px" }}>
              Stack
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {["Exasol Personal", "MongoDB", "Virtual Schema", "FastAPI", "XGBoost", "Leaflet", "OSRM", "dash-server"].map((svc) => (
                <span key={svc} className="mono" style={{
                  fontSize: "11.5px", fontWeight: 600, padding: "6px 12px",
                  borderRadius: "0", background: "#EAFBF3", border: "1px solid #A7E9CE", color: "#0B7A54",
                }}>
                  {svc}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <a href="https://github.com/yuviim/convoy" target="_blank" rel="noopener noreferrer" className="btn btn-pri">Source &#8594;</a>
          </div>
        </div>

        {/* CAPABILITIES */}
        <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px", marginBottom: "48px" }}>
          {capabilities.map((c) => (
            <div key={c.t} className="card" style={{ padding: "16px 18px" }}>
              <h4 style={{ fontSize: "13.5px", fontWeight: 700, marginBottom: "6px" }}>{c.t}</h4>
              <p style={{ fontSize: "12.5px", color: "#6B7280", lineHeight: 1.55 }}>{c.d}</p>
            </div>
          ))}
        </div>

        {/* ARCHITECTURE */}
        <div style={{ marginBottom: "16px" }}>
          <div className="eyebrow">Reference Architecture</div>
          <h2 style={{ marginBottom: "8px" }}>Two databases, each doing the job it's good at.</h2>
          <p style={{ color: "#6B7280", fontSize: "14px", maxWidth: "860px", marginBottom: "22px" }}>
            MongoDB owns live vehicle position and takes the write churn of telematics updates every few seconds.
            Exasol Personal owns the analytical and operational side \u2014 zones, assignments, run history, and the
            re-optimization UDF itself \u2014 reading vehicle position from Mongo through a Virtual Schema rather than
            duplicating it.
          </p>
        </div>
        <div className="card" style={{ padding: "24px", marginBottom: "56px" }}>
          <ArchitectureDiagram />
        </div>

        {/* LIVE DEMO */}
        <div style={{ marginBottom: "16px" }}>
          <div className="eyebrow">Live Demo</div>
          <h2 style={{ marginBottom: "8px" }}>Predict demand. Close a road. Watch it reroute.</h2>
        </div>
        <div className="card" style={{ padding: "24px", marginBottom: "56px" }}>
          <VideoEmbed />
        </div>

        {/* DECISIONS */}
        <div style={{ marginBottom: "16px" }}>
          <div className="eyebrow">Decisions I&rsquo;d Defend</div>
          <h2 style={{ marginBottom: "8px" }}>Trade-offs made on purpose, not by default.</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: "14px", marginBottom: "48px" }}>
          {decisions.map((d) => (
            <div key={d.t} className="card" style={{ padding: "18px 20px" }}>
              <h4 style={{ fontSize: "13.5px", fontWeight: 700, marginBottom: "8px" }}>{d.t}</h4>
              <p style={{ fontSize: "12.5px", color: "#6B7280", lineHeight: 1.6 }}>{d.d}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <section className="card" style={{ display: "flex", alignItems: "center", gap: "24px", justifyContent: "space-between", padding: "26px 30px", margin: "16px 0 0", flexWrap: "wrap" }}>
          <div>
            <h3>Want to see it run against a live disruption?</h3>
            <p style={{ fontSize: "12.5px", color: "#6B7280", maxWidth: "480px", marginTop: "8px" }}>
              Happy to walk through the re-optimization UDF, the Mongo federation, or the demand model in detail.
            </p>
          </div>
          <Link href="/contact" className="btn btn-pri">Get in touch &#8594;</Link>
        </section>
      </main>
      <RelatedContent
        heading="Related"
        keywords={["Convoy"]}
        pillars={PROJECTS.find((p) => p.name === "Convoy")!.pillars}
        projects={PROJECTS.filter((p) => p.name !== "Convoy")}
      />
      <SiteFooter />
    </div>
  );
}
