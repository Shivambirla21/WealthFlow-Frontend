import { useState } from 'react'
import { Bell, Inbox, Search, Settings } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useTheme } from '../hooks/useTheme.js'
import Button from '../components/ui/Button.jsx'
import IconButton from '../components/ui/IconButton.jsx'
import Card from '../components/ui/Card.jsx'
import Badge from '../components/ui/Badge.jsx'
import Chip from '../components/ui/Chip.jsx'
import Tabs from '../components/ui/Tabs.jsx'
import Switch from '../components/ui/Switch.jsx'
import Field from '../components/ui/Field.jsx'
import Input from '../components/ui/Input.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import Select from '../components/ui/Select.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import Textarea from '../components/ui/Textarea.jsx'
import Checkbox from '../components/ui/Checkbox.jsx'
import RadioGroup from '../components/ui/RadioGroup.jsx'
import Modal from '../components/ui/Modal.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import Popover from '../components/ui/Popover.jsx'
import Menu from '../components/ui/Menu.jsx'
import Tooltip from '../components/ui/Tooltip.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import Table from '../components/ui/Table.jsx'
import Pagination from '../components/ui/Pagination.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import Spinner from '../components/ui/Spinner.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import Kbd from '../components/ui/Kbd.jsx'
import ChartCard from '../components/ui/charts/ChartCard.jsx'
import ChartTooltip from '../components/ui/charts/ChartTooltip.jsx'
import Legend from '../components/ui/charts/Legend.jsx'
import Gauge from '../components/ui/charts/Gauge.jsx'
import Sparkline from '../components/ui/charts/Sparkline.jsx'
import DonutChart from '../components/ui/charts/DonutChart.jsx'
import CandleChart from '../components/ui/charts/CandleChart.jsx'

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-content-muted">{title}</h2>
      <Card className="flex flex-wrap items-start gap-4 p-5">{children}</Card>
    </section>
  )
}

const sampleRows = [
  { id: 1, name: 'Salary', category: 'Income', amount: 1250000, date: '2026-12-01' },
  { id: 2, name: 'Groceries', category: 'Food', amount: -42300, date: '2026-12-03' },
  { id: 3, name: 'Rent', category: 'Housing', amount: -350000, date: '2026-12-05' },
]

const tableColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  {
    key: 'amount',
    label: 'Amount',
    sortable: true,
    render: (r) => <MoneyText value={r.amount} signed />,
  },
  { key: 'date', label: 'Date' },
]

const sparkData = [12, 18, 14, 22, 19, 28, 24, 31, 27, 36]
const candles = [
  { date: 'd1', open: 100, high: 112, low: 96, close: 108, label: 'W1' },
  { date: 'd2', open: 108, high: 118, low: 104, close: 112, label: 'W2' },
  { date: 'd3', open: 112, high: 115, low: 98, close: 101, label: 'W3' },
  { date: 'd4', open: 101, high: 122, low: 99, close: 119, label: 'W4' },
  { date: 'd5', open: 119, high: 126, low: 110, close: 114, label: 'W5' },
  { date: 'd6', open: 114, high: 121, low: 108, close: 118, label: 'W6' },
  { date: 'd7', open: 118, high: 130, low: 116, close: 124, label: 'W7' },
  { date: 'd8', open: 124, high: 128, low: 112, close: 115, label: 'W8' },
]

export default function DevUiPage() {
  useDocumentTitle('UI Kit')
  const { theme, setTheme } = useTheme()

  const [tab, setTab] = useState('overview')
  const [switched, setSwitched] = useState(true)
  const [radio, setRadio] = useState('monthly')
  const [money, setMoney] = useState(1250000)
  const [page, setPage] = useState(1)
  const [range, setRange] = useState('1Y')
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content">UI Kit</h1>
          <p className="text-sm text-content-muted">
            Dev-only showcase of every primitive in <code>src/components/ui</code>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-content-muted">Theme</span>
          {['light', 'dark', 'system'].map((t) => (
            <Button
              key={t}
              variant={theme === t ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setTheme(t)}
            >
              {t}
            </Button>
          ))}
        </div>
      </header>

      <Section title="Buttons">
        {['primary', 'secondary', 'ghost', 'danger'].map((v) => (
          <Button key={v} variant={v}>
            {v}
          </Button>
        ))}
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
        <IconButton icon={Search} label="Search" />
        <IconButton icon={Bell} label="Notifications" />
        <IconButton icon={Settings} label="Settings" />
      </Section>

      <Section title="Badges & Chips">
        {['neutral', 'primary', 'success', 'warning', 'danger'].map((t) => (
          <Badge key={t} tone={t}>
            {t}
          </Badge>
        ))}
        <Chip selected>Selected</Chip>
        <Chip>Unselected</Chip>
        <Kbd>⌘K</Kbd>
        <Kbd>Esc</Kbd>
      </Section>

      <Section title="Cards & Stats">
        <StatCard label="Net worth" value="₹18,42,300" change={4.2} changeLabel="vs last month" />
        <StatCard label="Monthly spend" value="₹86,420" change={-2.1} changeLabel="vs last month" />
        <Card className="min-w-48 p-4">
          <p className="text-sm text-content-muted">Plain card</p>
          <p className="mt-1 text-lg font-semibold text-content">Content</p>
        </Card>
      </Section>

      <Section title="Money">
        <MoneyText value={1250000} />
        <MoneyText value={-42300} signed />
        <MoneyText value={0} />
        <div className="w-56">
          <Field label="Amount" hint="In rupees">
            <MoneyInput value={money} onChange={setMoney} placeholder="0.00" />
          </Field>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'details', label: 'Details' },
            { id: 'history', label: 'History' },
          ]}
          active={tab}
          onChange={setTab}
        />
        <p className="text-sm text-content-muted">Active: {tab}</p>
      </Section>

      <Section title="Toggles & Choice">
        <Switch checked={switched} onChange={setSwitched} label="Email alerts" />
        <Switch checked={false} onChange={() => {}} label="Disabled" disabled />
        <Checkbox label="Remember me" defaultChecked />
        <Checkbox label="Disabled option" disabled />
        <RadioGroup
          label="Frequency"
          value={radio}
          onChange={setRadio}
          options={[
            { value: 'monthly', label: 'Monthly' },
            { value: 'weekly', label: 'Weekly' },
            { value: 'yearly', label: 'Yearly' },
          ]}
        />
      </Section>

      <Section title="Form fields">
        <div className="grid w-full gap-4 sm:grid-cols-2">
          <Field label="Email" hint="We never share your email">
            <Input type="email" placeholder="you@example.com" />
          </Field>
          <Field label="Amount" error="Amount is required">
            <Input aria-invalid="true" placeholder="0.00" />
          </Field>
          <Field label="Category">
            <Select defaultValue="food">
              <option value="food">Food & Dining</option>
              <option value="travel">Travel</option>
              <option value="rent">Rent</option>
            </Select>
          </Field>
          <Field label="Date">
            <DateInput />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <Textarea placeholder="Add a note…" />
          </Field>
          <Field label="Disabled">
            <Input disabled placeholder="Not editable" />
          </Field>
        </div>
      </Section>

      <Section title="Overlays">
        <Button onClick={() => setModalOpen(true)}>Open modal</Button>
        <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
          Open drawer
        </Button>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Delete account
        </Button>
        <Popover trigger={<Button variant="secondary">Popover</Button>}>
          <div className="flex flex-col gap-2 p-3 text-sm">
            <p className="font-medium text-content">Popover content</p>
            <p className="text-content-muted">Click outside or press Esc to close.</p>
          </div>
        </Popover>
        <Menu
          trigger={<Button variant="secondary">Menu</Button>}
          items={[
            { label: 'Edit', onSelect: () => {} },
            { label: 'Duplicate', onSelect: () => {} },
            { label: 'Delete', danger: true, onSelect: () => {} },
          ]}
        />
        <Tooltip content="Tooltip text">
          <Button variant="ghost">Hover me</Button>
        </Tooltip>
      </Section>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Example modal">
        <p className="text-sm text-content-muted">
          Modal content. Focus is trapped inside; Esc and the backdrop close it.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setModalOpen(false)}>Confirm</Button>
        </div>
      </Modal>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Example drawer">
        <p className="text-sm text-content-muted">Drawer content slides in from the right.</p>
      </Drawer>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Delete account?"
        message="This permanently removes your data. Type DELETE to confirm."
        requireText="DELETE"
      />

      <Section title="Feedback">
        <div className="flex w-full flex-col gap-3">
          <ProgressBar value={72} max={100} label="Budget used" />
          <ProgressBar value={35} max={100} label="Savings goal" tone="success" />
          <ProgressBar value={90} max={100} label="Credit used" tone="danger" />
          <div className="flex items-center gap-3">
            <Spinner />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-24 w-full" />
        </div>
      </Section>

      <Section title="Data display">
        <div className="flex w-full flex-col gap-4">
          <Table columns={tableColumns} rows={sampleRows} />
          <Pagination page={page} totalPages={5} onChange={setPage} />
        </div>
      </Section>

      <Section title="States">
        <EmptyState
          icon={Inbox}
          title="No transactions yet"
          description="Add your first transaction to see insights here."
          action={<Button size="sm">Add transaction</Button>}
        />
        <ErrorState message="Failed to load data" onRetry={() => {}} />
      </Section>

      <Section title="Charts">
        <div className="grid w-full gap-4 lg:grid-cols-2">
          <ChartCard
            title="Net worth"
            description="Last 12 months"
            rangeTabs={[
              { id: '1M', label: '1M' },
              { id: '6M', label: '6M' },
              { id: '1Y', label: '1Y' },
            ]}
            activeRange={range}
            onRangeChange={setRange}
            table={
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b border-line">
                    <td className="py-1 text-content-muted">Jan</td>
                    <td className="py-1 text-right text-content">₹12,40,000</td>
                  </tr>
                  <tr>
                    <td className="py-1 text-content-muted">Dec</td>
                    <td className="py-1 text-right text-content">₹18,42,300</td>
                  </tr>
                </tbody>
              </table>
            }
          >
            <div className="flex h-40 items-end gap-2">
              {[40, 55, 48, 62, 58, 70, 66, 80, 75, 90, 85, 100].map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-primary" style={{ height: `${h}%` }} />
              ))}
            </div>
          </ChartCard>

          <ChartCard title="Loading chart" loading>
            <div />
          </ChartCard>
          <ChartCard
            title="Empty chart"
            empty
            emptyDescription="Data appears after your first sync."
          >
            <div />
          </ChartCard>
          <ChartCard title="Error chart" error="Network request failed">
            <div />
          </ChartCard>
        </div>

        <div className="mt-4 flex w-full flex-wrap items-center gap-6">
          <Gauge value={72} max={100} label="Health score" />
          <DonutChart
            data={[
              { label: 'Equity', value: 60, color: 'var(--color-chart-1)' },
              { label: 'Debt', value: 25, color: 'var(--color-chart-2)' },
              { label: 'Gold', value: 15, color: 'var(--color-chart-3)' },
            ]}
            centerLabel="₹18.4L"
            centerSubLabel="total"
          />
          <div className="flex flex-col gap-3">
            <Sparkline data={sparkData} width={160} height={40} />
            <Sparkline data={sparkData} width={160} height={40} color="var(--color-success)" />
            <Legend
              items={[
                { label: 'Net worth', color: 'var(--color-chart-1)' },
                { label: 'Goal', color: 'var(--color-chart-2)' },
                { label: 'Projected', color: 'var(--color-chart-4)', dashed: true },
              ]}
            />
          </div>
        </div>

        <div className="mt-4 w-full">
          <CandleChart candles={candles} height={220} />
        </div>

        <div className="mt-4">
          <ChartTooltip
            title="Dec 2026"
            rows={[
              { label: 'Income', value: 1250000, color: 'var(--color-success)' },
              { label: 'Expense', value: 508300, color: 'var(--color-danger)' },
            ]}
            valueFormatter={(v) => `₹${(v / 100).toLocaleString('en-IN')}`}
          />
        </div>
      </Section>
    </main>
  )
}
