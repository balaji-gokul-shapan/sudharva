import { Field } from "@/components/registration/components/Field";
import { CATEGORIES } from "../datas/expoData";

const ExhibitorInfoSection = ({ form, updateForm, errors = {} }) => {
  return (
    <section>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
        Brand & contact
      </p>
      <h2 className="mt-1 text-2xl font-black text-foreground">
        Introduce your team.
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        Sample details are prefilled so you can explore the complete flow.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          id="company"
          name="company"
          label="Company / brand"
          value={form.company}
          onChange={updateForm}
          error={errors.company}
          autoComplete="organization"
        />
        <div className="min-w-0">
          <label
            htmlFor="category"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Category
            <span className="text-accent" aria-hidden="true"> *</span>
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={updateForm}
            className="min-h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
          >
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>
        <Field
          id="contactName"
          name="contactName"
          label="Contact name"
          value={form.contactName}
          onChange={updateForm}
          error={errors.contactName}
          autoComplete="name"
        />
        <Field
          id="email"
          name="email"
          label="Email address"
          type="email"
          value={form.email}
          onChange={updateForm}
          error={errors.email}
          autoComplete="email"
        />
        <Field
          id="phone"
          name="phone"
          label="Phone number"
          type="tel"
          value={form.phone}
          onChange={updateForm}
          error={errors.phone}
          autoComplete="tel"
        />
        <Field
          id="website"
          name="website"
          label="Website"
          value={form.website}
          onChange={updateForm}
          placeholder="yourbrand.com"
          required={false}
          autoComplete="url"
        />
        <div className="min-w-0 sm:col-span-2 lg:col-span-3">
          <label htmlFor="notes" className="mb-2 block text-sm font-semibold text-foreground">
            Activation idea
          </label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={updateForm}
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-4 focus:ring-accent/10"
          />
        </div>
      </div>
    </section>
  );
};

export default ExhibitorInfoSection;
