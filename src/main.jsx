import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const initialJobs = [
  {
    id: crypto.randomUUID(),
    company: 'Northstar Labs',
    role: 'Frontend Engineer',
    location: 'Remote',
    salary: '$130k - $155k',
    status: 'Interview',
    dateApplied: '2026-06-18',
    nextStep: 'Technical screen on July 2',
    notes: 'Review React performance patterns and recent product launch.',
  },
  {
    id: crypto.randomUUID(),
    company: 'BrightPath Health',
    role: 'React Developer',
    location: 'Boston, MA',
    salary: '$115k - $135k',
    status: 'Applied',
    dateApplied: '2026-06-23',
    nextStep: 'Follow up next week',
    notes: 'Referral submitted by Morgan.',
  },
  {
    id: crypto.randomUUID(),
    company: 'Ledgerly',
    role: 'UI Engineer',
    location: 'New York, NY',
    salary: '$140k+',
    status: 'Offer',
    dateApplied: '2026-06-10',
    nextStep: 'Compare benefits package',
    notes: 'Strong team fit; negotiate remote flexibility.',
  },
];

const statuses = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
const statusClass = {
  Wishlist: 'status-wishlist',
  Applied: 'status-applied',
  Interview: 'status-interview',
  Offer: 'status-offer',
  Rejected: 'status-rejected',
};

function App() {
  const [jobs, setJobs] = useState(initialJobs);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [form, setForm] = useState({
    company: '', role: '', location: '', salary: '', status: 'Wishlist', dateApplied: new Date().toISOString().slice(0, 10), nextStep: '', notes: '',
  });

  const filteredJobs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const matchesQuery = [job.company, job.role, job.location, job.notes]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [jobs, query, statusFilter]);

  const metrics = useMemo(() => ({
    total: jobs.length,
    interviews: jobs.filter((job) => job.status === 'Interview').length,
    offers: jobs.filter((job) => job.status === 'Offer').length,
    active: jobs.filter((job) => !['Rejected', 'Offer'].includes(job.status)).length,
  }), [jobs]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function addJob(event) {
    event.preventDefault();
    if (!form.company.trim() || !form.role.trim()) return;
    setJobs((current) => [{ ...form, id: crypto.randomUUID() }, ...current]);
    setForm({ company: '', role: '', location: '', salary: '', status: 'Wishlist', dateApplied: new Date().toISOString().slice(0, 10), nextStep: '', notes: '' });
  }

  function changeStatus(id, status) {
    setJobs((current) => current.map((job) => (job.id === id ? { ...job, status } : job)));
  }

  function deleteJob(id) {
    setJobs((current) => current.filter((job) => job.id !== id));
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow"><Icon name="briefcase" /> Job search command center</p>
          <h1>Track every application from wishlist to offer.</h1>
          <p className="hero-copy">Organize roles, next steps, compensation notes, and interview progress in one focused React workspace.</p>
        </div>
        <div className="hero-card">
          <span>Active pipeline</span>
          <strong>{metrics.active}</strong>
          <small>{metrics.interviews} interviews · {metrics.offers} offers</small>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Job search metrics">
        <Metric icon={<Icon name="briefcase" />} label="Total roles" value={metrics.total} />
        <Metric icon={<Icon name="clock" />} label="Active leads" value={metrics.active} />
        <Metric icon={<Icon name="calendar" />} label="Interviews" value={metrics.interviews} />
        <Metric icon={<Icon name="check" />} label="Offers" value={metrics.offers} />
      </section>

      <section className="workspace">
        <form className="job-form" onSubmit={addJob}>
          <div className="section-heading">
            <h2>Add a role</h2>
            <p>Capture the essentials while the opportunity is fresh.</p>
          </div>
          <label>Company<input name="company" value={form.company} onChange={updateForm} placeholder="Acme Corp" required /></label>
          <label>Role<input name="role" value={form.role} onChange={updateForm} placeholder="Product Engineer" required /></label>
          <div className="form-row">
            <label>Location<input name="location" value={form.location} onChange={updateForm} placeholder="Remote" /></label>
            <label>Salary<input name="salary" value={form.salary} onChange={updateForm} placeholder="$120k - $150k" /></label>
          </div>
          <div className="form-row">
            <label>Status<select name="status" value={form.status} onChange={updateForm}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label>Date applied<input type="date" name="dateApplied" value={form.dateApplied} onChange={updateForm} /></label>
          </div>
          <label>Next step<input name="nextStep" value={form.nextStep} onChange={updateForm} placeholder="Recruiter call Friday" /></label>
          <label>Notes<textarea name="notes" value={form.notes} onChange={updateForm} placeholder="Contacts, links, prep notes..." rows="4" /></label>
          <button type="submit"><Icon name="plus" /> Add job</button>
        </form>

        <section className="board">
          <div className="board-toolbar">
            <div className="section-heading">
              <h2>Application board</h2>
              <p>{filteredJobs.length} matching roles</p>
            </div>
            <div className="filters">
              <label className="search-box"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search roles" /></label>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
            </div>
          </div>
          <div className="job-list">
            {filteredJobs.map((job) => <JobCard key={job.id} job={job} onStatusChange={changeStatus} onDelete={deleteJob} />)}
            {!filteredJobs.length && <p className="empty-state">No jobs match your current filters.</p>}
          </div>
        </section>
      </section>
    </main>
  );
}

function Icon({ name }) {
  const symbols = { briefcase: '💼', clock: '⏱️', calendar: '📅', check: '✅', plus: '+', search: '🔎', dollar: '💵', trash: '🗑️' };
  return <span className="icon" aria-hidden="true">{symbols[name]}</span>;
}

function Metric({ icon, label, value }) {
  return <article className="metric-card"><span>{icon}</span><p>{label}</p><strong>{value}</strong></article>;
}

function JobCard({ job, onStatusChange, onDelete }) {
  return (
    <article className="job-card">
      <div className="job-card-header">
        <div><h3>{job.role}</h3><p>{job.company} · {job.location || 'Location TBD'}</p></div>
        <span className={`status-pill ${statusClass[job.status]}`}>{job.status}</span>
      </div>
      <div className="job-details">
        <span><Icon name="dollar" /> {job.salary || 'Salary not listed'}</span>
        <span><Icon name="calendar" /> Applied {job.dateApplied || 'Not set'}</span>
      </div>
      <p className="next-step"><strong>Next:</strong> {job.nextStep || 'Add a follow-up task'}</p>
      {job.notes && <p className="notes">{job.notes}</p>}
      <div className="card-actions">
        <select value={job.status} onChange={(event) => onStatusChange(job.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
        <button className="delete-button" type="button" onClick={() => onDelete(job.id)}><Icon name="trash" /> Remove</button>
      </div>
    </article>
  );
}

createRoot(document.getElementById('root')).render(<App />);
