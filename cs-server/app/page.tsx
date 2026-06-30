"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: wire this up to your backend / API route / email service
    console.log("Enquiry submitted:", form);
    setSubmitted(true);
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  const committeeMembers = [
    {
      name: "Mr. Rajesh Kumar",
      designation: "President",
      contact: "+91 98765 43210",
    },
    {
      name: "Ms. Priya Sharma",
      designation: "Secretary",
      contact: "+91 98765 43211",
    },
    {
      name: "Mr. Amit Verma",
      designation: "Treasurer",
      contact: "+91 98765 43212",
    },
  ];

  const services = [
    {
      icon: "🏢",
      title: "Building Maintenance",
      desc: "Regular cleaning, repairs, water supply management, electricity support, and common area maintenance.",
    },
    {
      icon: "🛡️",
      title: "Security Management",
      desc: "Visitor management, security staff coordination, and monitoring for a safe residential environment.",
    },
    {
      icon: "📄",
      title: "Member Records",
      desc: "Proper maintenance of member details, documents, meeting records, notices, and society updates.",
    },
    {
      icon: "💧",
      title: "Water & Utility Support",
      desc: "Monitoring water supply, common electricity, lift services, and other society utility requirements.",
    },
    {
      icon: "🤝",
      title: "Community Support",
      desc: "Encouraging unity, resolving common issues, and supporting residents through society meetings.",
    },
    {
      icon: "📢",
      title: "Notices & Updates",
      desc: "Sharing important announcements, maintenance updates, meeting schedules, and payment reminders.",
    },
  ];

  const galleryItems = [
    {
      src: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
      alt: "Apartment Building",
      label: "Residential Blocks",
    },
    {
      src: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80",
      alt: "Garden Area",
      label: "Green Environment",
    },
    {
      src: "https://images.unsplash.com/photo-1598228723793-52759bba239c?auto=format&fit=crop&w=900&q=80",
      alt: "Community Area",
      label: "Community Space",
    },
  ];

  const navLinks = [
    { href: "#home", label: "Home" },
    { href: "#about", label: "About" },
    { href: "#services", label: "Services" },
    { href: "#members", label: "Members" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <div className="page">
      <header>
        <div className="container navbar">
          <div className="logo">
            <div className="logo-icon">C</div>
            <span>Cosmos Housing Society</span>
          </div>
          <nav>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="container hero-content">
          <h1>Welcome to Cosmos Housing Co-operative Society</h1>
          <p>
            Building a peaceful, secure, and well-managed residential community
            for all members with transparency, unity, and trust.
          </p>
          <a href="#contact" className="btn">
            Contact Society Office
          </a>
        </div>
      </section>

      <section id="about">
        <div className="container">
          <div className="section-title">
            <h2>About Our Society</h2>
            <p>
              Cosmos Housing Co-operative Society is committed to providing a
              safe, clean, and friendly living environment for residents and
              members.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-box">
              <h3>Our Mission</h3>
              <p>
                Our mission is to maintain society facilities, support
                residents, manage society records, and promote co-operation
                among all members. We focus on transparent administration,
                timely maintenance, and better community living.
              </p>
            </div>

            <div className="about-box">
              <h3>Society Highlights</h3>
              <p>
                The society provides organized maintenance, member support,
                safety management, meeting updates, and proper documentation for
                housing society activities.
              </p>
              <div className="stats">
                <div className="stat-card">
                  <h4>100+</h4>
                  <p>Members</p>
                </div>
                <div className="stat-card">
                  <h4>24/7</h4>
                  <p>Security</p>
                </div>
                <div className="stat-card">
                  <h4>10+</h4>
                  <p>Facilities</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="services" id="services">
        <div className="container">
          <div className="section-title">
            <h2>Our Services</h2>
            <p>
              We manage essential housing society services for the comfort and
              convenience of all residents.
            </p>
          </div>

          <div className="cards">
            {services.map((service) => (
              <div className="card" key={service.title}>
                <div className="icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="members" id="members">
        <div className="container">
          <div className="section-title">
            <h2>Managing Committee</h2>
            <p>
              Our committee members work together to manage society activities
              and support residents.
            </p>
          </div>

          <div className="member-list">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Designation</th>
                  <th>Contact</th>
                </tr>
              </thead>
              <tbody>
                {committeeMembers.map((member) => (
                  <tr key={member.name}>
                    <td>{member.name}</td>
                    <td>{member.designation}</td>
                    <td>{member.contact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="gallery">
        <div className="container">
          <div className="section-title">
            <h2>Society Facilities</h2>
            <p>
              Comfortable living spaces and well-maintained common facilities
              for residents.
            </p>
          </div>

          <div className="gallery-grid">
            {galleryItems.map((item) => (
              <div className="gallery-card" key={item.label}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt={item.alt} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="container">
          <div className="section-title">
            <h2>Contact Us</h2>
            <p>
              For membership details, maintenance support, complaints, and
              society updates, contact the society office.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-box contact-info">
              <h3>Society Office</h3>
              <p>
                <strong>Address:</strong> Cosmos Housing Co-operative Society,
                Dollyguj, Sri vijayapuram
              </p>
              <p>
                <strong>Phone:</strong> +91 98765 43210
              </p>
              <p>
                <strong>Email:</strong> info@cosmoshousingsociety.com
              </p>
              <p>
                <strong>Office Timings:</strong> Monday to Saturday, 10:00 AM to
                5:00 PM
              </p>
            </div>

            <div className="contact-box">
              <h3>Send Enquiry</h3>
              {submitted ? (
                <p>
                  Thank you! Your enquiry has been submitted. We&apos;ll get
                  back to you soon.
                </p>
              ) : (
                <form onSubmit={handleSubmit}>
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Your Phone Number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                  <textarea
                    name="message"
                    placeholder="Your Message"
                    value={form.message}
                    onChange={handleChange}
                  />
                  <button type="submit">Submit Message</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer>
        {navLinks.map((link, i) => (
          <span key={link.href}>
            <a href={link.href}>{link.label}</a>
            {i < navLinks.length - 1 && " | "}
          </span>
        ))}
        <p>
          &copy; 2026 Cosmos Housing Co-operative Society. All Rights Reserved.
        </p>
        <p>Designed and Developed by AV Software Technologies.</p>
      </footer>

      <style jsx>{`
        .page {
          background: #f5f7fb;
          color: #1f2937;
          line-height: 1.6;
        }

        header {
          width: 100%;
          background: #ffffff;
          box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
          position: sticky;
          top: 0;
          z-index: 1000;
        }

        .container {
          width: 90%;
          max-width: 1200px;
          margin: auto;
        }

        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 22px;
          font-weight: 700;
          color: #064e3b;
        }

        .logo-icon {
          width: 42px;
          height: 42px;
          background: linear-gradient(135deg, #059669, #065f46);
          color: white;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
          font-weight: 700;
        }

        nav ul {
          list-style: none;
          display: flex;
          gap: 26px;
        }

        nav a {
          text-decoration: none;
          color: #1f2937;
          font-weight: 500;
          transition: 0.3s;
        }

        nav a:hover {
          color: #059669;
        }

        .hero {
          min-height: 88vh;
          display: flex;
          align-items: center;
          background:
            linear-gradient(rgba(6, 78, 59, 0.82), rgba(6, 78, 59, 0.82)),
            url("https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80")
              center/cover no-repeat;
          color: white;
          text-align: center;
        }

        .hero-content {
          max-width: 850px;
          margin: auto;
        }

        .hero h1 {
          font-size: 48px;
          line-height: 1.2;
          margin-bottom: 20px;
        }

        .hero p {
          font-size: 18px;
          margin-bottom: 32px;
        }

        .btn {
          display: inline-block;
          background: #fbbf24;
          color: #1f2937;
          padding: 13px 28px;
          border-radius: 30px;
          text-decoration: none;
          font-weight: 600;
          transition: 0.3s;
        }

        .btn:hover {
          background: #ffffff;
          transform: translateY(-3px);
        }

        section {
          padding: 80px 0;
        }

        .section-title {
          text-align: center;
          margin-bottom: 45px;
        }

        .section-title h2 {
          font-size: 34px;
          color: #064e3b;
          margin-bottom: 10px;
        }

        .section-title p {
          color: #6b7280;
          max-width: 700px;
          margin: auto;
        }

        .about-grid,
        .contact-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 35px;
          align-items: center;
        }

        .about-box,
        .contact-box {
          background: white;
          padding: 32px;
          border-radius: 18px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
        }

        .about-box h3,
        .contact-box h3 {
          color: #064e3b;
          margin-bottom: 15px;
          font-size: 24px;
        }

        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-top: 25px;
        }

        .stat-card {
          background: #ecfdf5;
          padding: 20px;
          border-radius: 15px;
          text-align: center;
        }

        .stat-card h4 {
          font-size: 26px;
          color: #059669;
        }

        .services {
          background: #ffffff;
        }

        .cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
        }

        .card {
          background: #f9fafb;
          padding: 30px;
          border-radius: 18px;
          border: 1px solid #e5e7eb;
          transition: 0.3s;
        }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
        }

        .card .icon {
          font-size: 38px;
          margin-bottom: 15px;
        }

        .card h3 {
          color: #064e3b;
          margin-bottom: 10px;
        }

        .members {
          background: #ecfdf5;
        }

        .member-list {
          background: white;
          padding: 30px;
          border-radius: 18px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th,
        td {
          padding: 14px;
          border-bottom: 1px solid #e5e7eb;
          text-align: left;
        }

        th {
          background: #064e3b;
          color: white;
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .gallery-card {
          height: 230px;
          border-radius: 18px;
          overflow: hidden;
          position: relative;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }

        .gallery-card :global(img) {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .gallery-card span {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(6, 78, 59, 0.85);
          color: white;
          padding: 12px;
          font-weight: 600;
          text-align: center;
        }

        .contact-info p {
          margin-bottom: 12px;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        input,
        textarea {
          width: 100%;
          padding: 13px;
          border: 1px solid #d1d5db;
          border-radius: 10px;
          outline: none;
          font-size: 15px;
          font-family: inherit;
        }

        textarea {
          min-height: 120px;
          resize: vertical;
        }

        button {
          border: none;
          background: #059669;
          color: white;
          padding: 13px;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }

        button:hover {
          background: #064e3b;
        }

        footer {
          background: #064e3b;
          color: white;
          text-align: center;
          padding: 25px 10px;
        }

        footer :global(a) {
          color: #ecfdf5;
          text-decoration: none;
        }

        footer :global(a:hover) {
          color: #fbbf24;
        }

        footer p {
          margin-bottom: 6px;
        }

        @media (max-width: 900px) {
          .about-grid,
          .contact-grid,
          .cards,
          .gallery-grid {
            grid-template-columns: 1fr;
          }

          .hero h1 {
            font-size: 36px;
          }

          nav ul {
            gap: 14px;
            font-size: 14px;
          }
        }

        @media (max-width: 650px) {
          .navbar {
            flex-direction: column;
            gap: 15px;
          }

          nav ul {
            flex-wrap: wrap;
            justify-content: center;
          }

          .hero h1 {
            font-size: 30px;
          }

          .stats {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap");

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          font-family: "Poppins", sans-serif;
        }

        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
}
