import { test, expect, type Page } from '@playwright/test';
import { USERS_URL, at, calendarAs, inDays, openAllDay, openForm, openPage, resetBackend, seed, tokenFor, todayUtc, type User } from './helpers';

test.beforeEach(async ({ request }) => resetBackend(request));

const field = {
  title: (p: Page) => p.getByLabel('Event Title *'),
  date: (p: Page) => p.getByLabel('Date *'),
  start: (p: Page) => p.getByLabel('Start Time *'),
  students: (p: Page) => p.getByRole('combobox', { name: /Students/ }),
  create: (p: Page) => p.getByRole('button', { name: 'Create & Send Invites' }),
  duration: (p: Page, m: number) => p.getByRole('button', { name: `${m}m`, exact: true }),
};
const options = (p: Page) => p.getByRole('listbox', { name: 'Matching students' }).getByRole('option');
const chips = (p: Page) => p.getByRole('list', { name: 'Selected students' }).getByRole('listitem');

async function pickStudent(page: Page, query: string, name: RegExp) {
  await field.students(page).fill(query);
  await page.getByRole('option', { name }).click();
}
async function setWhen(page: Page, hour: string) {
  await field.date(page).fill(todayUtc());
  await field.start(page).fill(hour);
}
const mine = async (request: any, teacher: User) => calendarAs(request, await tokenFor(request, teacher));

test.describe('creating a class', () => {
  test('search for a student, invite someone who has not signed up, and create a group class', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const ann = await seed(request, 'student', 'Ann Student');
    await seed(request, 'student', 'Ben Student');
    const page = await openPage(context, request, teacher);
    await openForm(page);

    await field.title(page).fill('AP Calculus group');
    await pickStudent(page, 'ann', /Ann Student/);
    await field.students(page).fill('carl@new.example.test');
    await page.getByRole('option', { name: /Invite carl@new.example.test/ }).click();
    await expect(chips(page)).toHaveCount(2);
    await expect(chips(page).nth(1)).toContainText('invite');
    await setWhen(page, '10:00');
    await field.create(page).click();

    const card = page.locator('.fc-event', { hasText: 'AP Calculus group' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('Ann Student +1');
    await expect(field.title(page)).toHaveCount(0); // the form closes...

    const [ev] = await (await mine(request, teacher)).list();
    expect(ev.ownerId).toBe(teacher.id);
    expect(ev.participants.map((p: any) => p.email).sort()).toEqual([ann.email, 'carl@new.example.test']);
    expect(ev.participants.find((p: any) => p.email === ann.email).userId).toBe(ann.id);
    expect(ev.participants.every((p: any) => p.status === 'invited')).toBe(true);
    expect(ev.meetingUrl).toMatch(/^https:\/\/meet\.example\.test\/sync-/);
  });

  test('the picker finds students only, by name or email, hides ones already chosen, and works from the keyboard', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await seed(request, 'student', 'Ann Student');
    await seed(request, 'student', 'Ben Bright');
    await seed(request, 'teacher', 'Annabel Teacher');
    await seed(request, 'admin', 'Ann Admin');
    const page = await openPage(context, request, teacher);
    await openForm(page);

    await field.students(page).fill('ann');
    await expect(options(page)).toHaveCount(1);
    await expect(options(page).first()).toContainText('Ann Student');
    await field.students(page).fill('bright');
    await expect(options(page).first()).toContainText('Ben Bright');
    await field.students(page).fill('zzz-nobody');
    await expect(page.getByText('No student found')).toBeVisible();

    await field.students(page).fill('ben');
    await field.students(page).press('Enter');
    await expect(chips(page)).toHaveCount(1);
    await expect(chips(page).first()).toContainText('Ben Bright');
    await field.students(page).fill('ben');
    await expect(page.getByText('No student found')).toBeVisible(); // already chosen, so not offered again
    await page.getByRole('button', { name: /^Remove ben/ }).click();
    await expect(chips(page)).toHaveCount(0);

    await field.students(page).fill('not-an-email');
    await expect(page.getByRole('option', { name: /Invite/ })).toHaveCount(0);
  });

  test('Create stays disabled until the form is valid; students are only required for coaching', async ({ context, request }) => {
    await seed(request, 'student', 'Ann Student');
    const page = await openPage(context, request, await seed(request, 'teacher', 'Tess Teacher'));
    await openForm(page);
    const missing = page.getByTestId('missing');
    await expect(field.create(page)).toBeDisabled();
    await expect(missing).toContainText('a title');
    await expect(missing).toContainText('at least one student');

    await field.title(page).fill('Algebra');
    await expect(field.create(page)).toBeDisabled();
    await expect(missing).toContainText('at least one student');
    await pickStudent(page, 'ann', /Ann Student/);
    await expect(field.create(page)).toBeEnabled();
    await expect(missing).toHaveCount(0);

    await page.getByRole('button', { name: 'Remove' }).first().click();
    await expect(field.create(page)).toBeDisabled();
    await page.getByRole('button', { name: 'Personal' }).click();
    await expect(field.create(page)).toBeEnabled(); // a personal block needs no students
    await page.getByRole('button', { name: 'Coaching' }).click();
    await expect(field.create(page)).toBeDisabled();
    await field.date(page).fill('');
    await page.getByRole('button', { name: 'Personal' }).click();
    await expect(missing).toContainText('a date');
    await field.date(page).fill(todayUtc());
    await field.title(page).fill('   ');
    await expect(missing).toContainText('a title');
  });

  test('personal blocks can be created with no students, and get their own card style; office hours are no longer offered', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const page = await openPage(context, request, teacher);
    await openForm(page);
    await expect(page.getByRole('button', { name: 'Office Hr' })).toHaveCount(0);
    await field.title(page).fill('Drop-in help');
    await page.getByRole('button', { name: 'Personal' }).click();
    await setWhen(page, '12:00');
    await field.create(page).click();
    const card = page.locator('.fc-event.cat-personal', { hasText: 'Drop-in help' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('PERSONAL');
    expect((await (await mine(request, teacher)).list())[0]).toMatchObject({ category: 'personal', participantCount: 0 });
  });

  test('the video-meeting switch controls whether the class gets a link', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const page = await openPage(context, request, teacher);
    await openForm(page);
    await page.getByRole('button', { name: 'Personal' }).click();
    await field.title(page).fill('With link');
    await setWhen(page, '09:00');
    await field.create(page).click();
    await expect(page.locator('.fc-event', { hasText: 'With link' })).toBeVisible();

    await openForm(page);
    await page.getByRole('switch', { name: 'Add video meeting' }).click();
    await field.title(page).fill('Without link');
    await setWhen(page, '11:00');
    await field.create(page).click();
    await expect(page.locator('.fc-event', { hasText: 'Without link' })).toBeVisible();

    const evs = await (await mine(request, teacher)).list();
    expect(evs.find((e) => e.title === 'With link').meetingUrl).toMatch(/^https:\/\/meet\.example\.test\/sync-/);
    expect(evs.find((e) => e.title === 'Without link').meetingUrl).toBeNull();
  });
});

test.describe('clashes', () => {
  test('overlapping the teacher\'s own class asks first, and "Book anyway" books it', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await (await mine(request, teacher)).create({ title: 'First', start: at(10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    await openForm(page);
    await page.getByRole('button', { name: 'Personal' }).click();
    await field.title(page).fill('Second');
    await setWhen(page, '10:30');
    await field.create(page).click();
    await expect(page.locator('.err')).toContainText('overlaps another class');
    expect(await (await mine(request, teacher)).list()).toHaveLength(1);
    await page.getByRole('button', { name: 'Book anyway' }).click();
    await expect(page.locator('.fc-event', { hasText: 'Second' })).toBeVisible();
    expect(await (await mine(request, teacher)).list()).toHaveLength(2);
  });

  test('a student already in another teacher\'s class at that time is named, without revealing the other class', async ({ context, request }) => {
    const [t1, t2] = [await seed(request, 'teacher', 'Tess Teacher'), await seed(request, 'teacher', 'Tom Teacher')];
    const busy = await seed(request, 'student', 'Busy Student');
    await (await mine(request, t2)).create({ title: 'Secret other class', start: at(10), durationMinutes: 60, participants: [{ email: busy.email }] });
    const page = await openPage(context, request, t1);
    await openForm(page);
    await field.title(page).fill('Mine');
    await pickStudent(page, 'busy', /Busy Student/);
    await setWhen(page, '10:00');
    await field.create(page).click();
    await expect(page.locator('.err')).toContainText(`Already in another class at this time: ${busy.email}`);
    await expect(page.getByText('Secret other class')).toHaveCount(0);
    await page.getByRole('button', { name: 'Book anyway' }).click();
    await expect(page.locator('.fc-event', { hasText: 'Mine' })).toBeVisible();
  });
});

test.describe('a class in the calendar', () => {
  test('the roster shows who accepted, declined or has not answered', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const [a, b, c] = [await seed(request, 'student', 'Ann Student'), await seed(request, 'student', 'Ben Student'), await seed(request, 'student', 'Cy Student')];
    const t = await mine(request, teacher);
    const ev = await t.create({ title: 'Group chem', start: at(10), durationMinutes: 60, participants: [a, b, c].map((s) => ({ email: s.email, userId: s.id })) });
    await calendarAs(request, await tokenFor(request, a)).call('POST', `/v1/events/${ev.id}/respond`, { response: 'accepted' });
    await calendarAs(request, await tokenFor(request, b)).call('POST', `/v1/events/${ev.id}/respond`, { response: 'declined' });

    const page = await openPage(context, request, teacher);
    await page.locator('.fc-event', { hasText: 'Group chem' }).click();
    const drawer = page.getByRole('complementary', { name: 'Lesson details' });
    await expect(drawer).toContainText('Students (3)');
    await expect(drawer).toContainText('1 accepted · 1 declined · 1 waiting');
    const row = (name: string) => drawer.getByRole('list', { name: 'Students in this class' }).getByRole('listitem').filter({ hasText: name });
    await expect(row('Ann Student')).toContainText('Accepted');
    await expect(row('Ben Student')).toContainText('Declined');
    await expect(row('Cy Student')).toContainText('Waiting');
    await expect(drawer.getByRole('link', { name: 'Join video meeting' })).toHaveCount(0); // none was requested
  });

  test('remove a student and add another, with the roster updating', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const [a, b] = [await seed(request, 'student', 'Ann Student'), await seed(request, 'student', 'Ben Student')];
    const t = await mine(request, teacher);
    await t.create({ title: 'Roster', start: at(10), durationMinutes: 60, participants: [{ email: a.email, userId: a.id }] });
    const page = await openPage(context, request, teacher);
    await page.locator('.fc-event', { hasText: 'Roster' }).click();
    const drawer = page.getByRole('complementary', { name: 'Lesson details' });

    await drawer.getByRole('combobox', { name: /Add students/ }).fill('ben');
    await page.getByRole('option', { name: /Ben Student/ }).click();
    await drawer.getByRole('button', { name: 'Add to class' }).click();
    await expect(drawer.getByRole('listitem').filter({ hasText: 'Ben Student' })).toBeVisible();
    await expect(drawer).toContainText('Students (2)');

    await drawer.getByRole('button', { name: `Remove ${a.email}` }).click();
    await expect(drawer.getByRole('listitem').filter({ hasText: 'Ann Student' })).toHaveCount(0);
    await expect(drawer).toContainText('Students (1)');
    expect((await t.list())[0].participants.map((p: any) => p.email)).toEqual([b.email]);
  });

  test('adding a student who is busy elsewhere asks first', async ({ context, request }) => {
    const [t1, t2] = [await seed(request, 'teacher', 'Tess Teacher'), await seed(request, 'teacher', 'Tom Teacher')];
    const busy = await seed(request, 'student', 'Busy Student');
    await (await mine(request, t2)).create({ title: 'Elsewhere', start: at(10), durationMinutes: 60, participants: [{ email: busy.email }] });
    await (await mine(request, t1)).create({ title: 'Mine', start: at(10), durationMinutes: 60 });
    const page = await openPage(context, request, t1);
    await page.locator('.fc-event', { hasText: 'Mine' }).click();
    const drawer = page.getByRole('complementary', { name: 'Lesson details' });
    const roster = drawer.getByRole('list', { name: 'Students in this class' });
    await drawer.getByRole('combobox', { name: /Add students/ }).fill('busy');
    await page.getByRole('option', { name: /Busy Student/ }).click();
    await drawer.getByRole('button', { name: 'Add to class' }).click();
    await expect(drawer.locator('.err')).toContainText(busy.email);
    await expect(roster.getByRole('listitem').filter({ hasText: 'Busy Student' })).toHaveCount(0);
    await drawer.getByRole('button', { name: 'Add anyway' }).click();
    await expect(roster.getByRole('listitem').filter({ hasText: 'Busy Student' })).toBeVisible();
  });

  test('cancelling removes the class from the calendar and keeps the record', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const t = await mine(request, teacher);
    const ev = await t.create({ title: 'To cancel', start: at(10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    await page.locator('.fc-event', { hasText: 'To cancel' }).click();
    page.once('dialog', (d) => d.accept());
    await page.getByRole('complementary', { name: 'Lesson details' }).getByRole('button', { name: 'Cancel lesson' }).click();
    await expect(page.locator('.fc-event', { hasText: 'To cancel' })).toHaveCount(0);
    await expect(page.getByRole('complementary', { name: 'My classes' })).toBeVisible(); // back to the list
    await expect(page.getByRole('complementary', { name: 'My classes' }).getByRole('article', { name: /To cancel/ })).toHaveCount(0);
    expect((await t.call('GET', `/v1/events/${ev.id}`)).body.status).toBe('cancelled');
  });

  test('dragging a class to another time moves it and asks every student to answer again', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const s = await seed(request, 'student', 'Ann Student');
    const t = await mine(request, teacher);
    const ev = await t.create({ title: 'Drag me', start: at(10), durationMinutes: 60, participants: [{ email: s.email, userId: s.id }] });
    await calendarAs(request, await tokenFor(request, s)).call('POST', `/v1/events/${ev.id}/respond`, { response: 'accepted' });

    const page = await openPage(context, request, teacher);
    const card = page.locator('.fc-event', { hasText: 'Drag me' });
    const target = page.locator('.fc-timegrid-slot-lane[data-time="14:00:00"]');
    await card.scrollIntoViewIfNeeded();
    const [e, tg] = [await card.boundingBox(), await target.boundingBox()];
    const x = e!.x + e!.width / 2;
    await page.mouse.move(x, e!.y + 4);
    await page.mouse.down();
    await page.mouse.move(x, e!.y + 40, { steps: 5 });
    await page.mouse.move(x, tg!.y - 10, { steps: 10 }); // the grab offset (4px) shifts FullCalendar's hit zone up; this lands the event on the 14:00 quarter
    await page.mouse.up();

    await expect.poll(async () => (await t.call('GET', `/v1/events/${ev.id}`)).body.start).toBe(`${todayUtc()}T14:00:00.000Z`);
    const moved = (await t.call('GET', `/v1/events/${ev.id}`)).body;
    expect(moved.end).toBe(`${todayUtc()}T15:00:00.000Z`);
    expect(moved.participants[0].status).toBe('invited');
  });
});

test.describe('a teacher\'s calendar is their own', () => {
  test('another teacher\'s classes are neither shown nor reachable', async ({ context, request }) => {
    const [t1, t2] = [await seed(request, 'teacher', 'Tess Teacher'), await seed(request, 'teacher', 'Tom Teacher')];
    const theirs = await (await mine(request, t1)).create({ title: 'Tess private class', start: at(10), durationMinutes: 60 });
    await (await mine(request, t2)).create({ title: 'Tom class', start: at(10), durationMinutes: 60 });
    const page = await openPage(context, request, t2);
    await expect(page.locator('.fc-event', { hasText: 'Tom class' })).toBeVisible();
    await expect(page.locator('.fc-event', { hasText: 'Tess private class' })).toHaveCount(0);
    expect((await page.request.get(`/api/events/${theirs.id}`)).status()).toBe(404);
    expect((await page.request.fetch(`/api/events/${theirs.id}`, { method: 'PATCH', data: { title: 'hijacked' } })).status()).toBe(404);
    expect((await page.request.fetch(`/api/events/${theirs.id}`, { method: 'DELETE' })).status()).toBe(404);
    expect((await calendarAs(request, await tokenFor(request, t1)).call('GET', `/v1/events/${theirs.id}`)).body.title).toBe('Tess private class');
  });
});

test.describe('the top bar and free times', () => {
  test('counts this week\'s classes and the hours by type', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await openAllDay(request, teacher);
    const t = await mine(request, teacher);
    await t.create({ title: 'A', start: at(9), durationMinutes: 120, category: 'tutoring' });
    await t.create({ title: 'B', start: at(13), durationMinutes: 60, category: 'office_hours' });
    const page = await openPage(context, request, teacher);
    await expect(page.getByText('• 2 classes this week')).toBeVisible();
    await expect(page.getByText('2h Coaching')).toBeVisible();
    await expect(page.getByText('1h Office hours')).toBeVisible();
    await expect(page.getByText('3 hrs')).toBeVisible();
  });

  test('free times are shaded from the teacher\'s own hours, and can be switched off', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await openAllDay(request, teacher);
    const page = await openPage(context, request, teacher);
    const free = page.locator('.fc-bg-event.free');
    await expect(free.first()).toBeVisible();
    await page.getByLabel('Shade free times for this duration').uncheck();
    await expect(free).toHaveCount(0);
    await page.getByLabel('Shade free times for this duration').check();
    await expect(free.first()).toBeVisible();
  });
});

test.describe('the calendar itself', () => {
  test('switching views, the toolbar above the grid, and dragging across it to pre-fill the form', async ({ context, request }) => {
    const page = await openPage(context, request, await seed(request, 'teacher', 'Tess Teacher'));
    const bar = await page.locator('.cal-toolbar').boundingBox();
    const header = await page.locator('.fc-col-header').boundingBox();
    expect(bar!.y + bar!.height).toBeLessThanOrEqual(header!.y + 1);
    await expect(page.locator('.cal-toolbar .tz-chip')).toHaveText(/^GMT/);

    await page.getByRole('button', { name: 'Month', exact: true }).click();
    await expect(page.locator('.fc-dayGridMonth-view')).toBeVisible();
    await page.getByRole('button', { name: 'Week', exact: true }).click();

    const col = page.locator('.fc-timegrid-col.fc-day-today');
    const from = page.locator('.fc-timegrid-slot-lane[data-time="10:00:00"]');
    await from.scrollIntoViewIfNeeded();
    const [c, a] = [await col.boundingBox(), await from.boundingBox()];
    const x = c!.x + c!.width / 2;
    // one row is one hour; dragging snaps to 15 minutes, so the bottom edge of the 10:00 row ends the selection at 11:00
    await page.mouse.move(x, a!.y + 3);
    await page.mouse.down();
    await page.mouse.move(x, a!.y + a!.height / 2, { steps: 5 });
    await page.mouse.move(x, a!.y + a!.height - 3, { steps: 5 });
    await page.mouse.up();
    await expect(field.date(page)).toHaveValue(dmy(todayUtc()));
    await expect(field.start(page)).toHaveValue('10:00');
    await expect(field.duration(page, 60)).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('"My classes" for teachers, with New lesson over it', () => {
  const panel = (p: Page) => p.getByRole('complementary', { name: 'My classes' });

  test('lists the teacher\'s own upcoming classes, with their students, and nobody else\'s', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const other = await seed(request, 'teacher', 'Tom Teacher');
    const ann = await seed(request, 'student', 'Ann Student');
    await (await mine(request, teacher)).create({ title: 'Algebra group', start: inDays(1, 10), durationMinutes: 60, participants: [{ email: ann.email }, { email: 'new@example.test' }] });
    await (await mine(request, other)).create({ title: 'Not mine', start: inDays(1, 12), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);

    const card = panel(page).getByRole('article', { name: /Algebra group/ });
    await expect(card).toBeVisible();
    await expect(card).toContainText('2 students');
    await expect(card).toContainText('2 waiting');
    await expect(card.getByRole('button', { name: 'Accept' })).toHaveCount(0); // students answer; teachers only look
    await expect(panel(page).getByRole('article', { name: /Not mine/ })).toHaveCount(0);
  });

  test('clicking a class opens its details; closing them returns to the list', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await (await mine(request, teacher)).create({ title: 'Geometry', start: inDays(1, 10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    await panel(page).getByRole('article', { name: /Geometry/ }).click();
    const details = page.getByRole('complementary', { name: 'Lesson details' });
    await expect(details.getByLabel('Event Title *')).toHaveValue('Geometry');
    await details.getByRole('button', { name: 'Close panel' }).click();
    await expect(panel(page).getByRole('article', { name: /Geometry/ })).toBeVisible();
  });

  test('Quick Add Lesson opens the form on top of the list, and closing it shows the list again', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const page = await openPage(context, request, teacher);
    await expect(page.getByRole('complementary', { name: 'New lesson' })).toHaveCount(0);
    await openForm(page);
    const form = await page.getByRole('complementary', { name: 'New lesson' }).boundingBox();
    const slot = await page.locator('.pending-slot').boundingBox();
    if (slot) expect(form!.x >= slot.x + slot.width || form!.x + form!.width <= slot.x).toBe(true); // floats beside the slot, never over it, so it can still be dragged
    await page.getByRole('button', { name: 'Close panel' }).click();
    await expect(page.getByRole('complementary', { name: 'New lesson' })).toHaveCount(0);
    await expect(panel(page)).toBeVisible();
  });

  test('creating a class closes the form and the class appears in the list', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const page = await openPage(context, request, teacher);
    await openForm(page);
    await page.getByRole('button', { name: 'Personal' }).click();
    await field.title(page).fill('Planning block');
    await field.date(page).fill(inDays(1, 9).slice(0, 10));
    await field.start(page).fill('09:00');
    await field.create(page).click();
    await expect(page.getByRole('complementary', { name: 'New lesson' })).toHaveCount(0);
    await expect(panel(page).getByRole('article', { name: /Planning block/ })).toBeVisible();
  });
});

test.describe('lesson dialog', () => {
  test('clicking the calendar highlights the time window and opens the dialog; its time can be changed', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await openAllDay(request, teacher);
    const page = await openPage(context, request, teacher);
    const lane = (await page.locator('.fc-timegrid-slot-lane[data-time="10:00:00"]').first().boundingBox())!;
    const today = (await page.locator('.fc-timegrid-col.fc-day-today').boundingBox())!;
    await page.mouse.click(today.x + today.width / 2, lane.y + 3); // a single click at the top of the 10:00 hour
    const form = page.getByRole('complementary', { name: 'New lesson' });
    await expect(form).toBeVisible();
    await expect(field.start(page)).toHaveValue('10:00');
    const slot = page.locator('.pending-slot');
    await expect(slot).toContainText('10:00 – 11:00 AM'); // the highlighted slot names its window
    await field.start(page).fill('14:30');
    await expect(slot).toContainText('2:30 – 3:30 PM');
    const [f, s] = [(await form.boundingBox())!, (await slot.boundingBox())!];
    expect(f.x >= s.x + s.width || f.x + f.width <= s.x).toBe(true); // opened beside the clicked slot, not over it
  });

  test('on a short window the dialog stays inside it and scrolls to its last buttons', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await (await mine(request, teacher)).create({ title: 'Geometry', start: inDays(1, 10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    await page.setViewportSize({ width: 1200, height: 560 });
    await page.locator('.fc-event', { hasText: 'Geometry' }).click();
    const d = page.getByRole('complementary', { name: 'Lesson details' });
    await expect(d).toBeVisible();
    const box = (await d.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(560); // not cut off by the bottom of the window
    await expect(d.getByRole('button', { name: 'Cancel lesson' })).not.toBeInViewport();
    await d.locator('.d-body').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await expect(d.getByRole('button', { name: 'Cancel lesson' })).toBeInViewport(); // reachable by scrolling inside the dialog
  });

  test('clicking a class opens its dialog beside that class', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await (await mine(request, teacher)).create({ title: 'Geometry', start: inDays(1, 10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    const ev = page.locator('.fc-event', { hasText: 'Geometry' });
    await ev.click();
    const [e, d] = [(await ev.boundingBox())!, (await page.getByRole('complementary', { name: 'Lesson details' }).boundingBox())!];
    expect(d.x >= e.x + e.width || d.x + d.width <= e.x).toBe(true);
    expect(d.y <= e.y + e.height && d.y + d.height >= e.y).toBe(true); // level with the class, not in a far corner
  });

  test('clicking an existing class edits its title, time and length in the same dialog', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await openAllDay(request, teacher);
    const ev = await (await mine(request, teacher)).create({ title: 'Geometry', start: inDays(1, 10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);
    await page.getByRole('article', { name: /Geometry/ }).click();
    const d = page.getByRole('complementary', { name: 'Lesson details' });
    await expect(d.getByRole('button', { name: 'Save changes' })).toBeDisabled(); // nothing changed yet
    await d.getByLabel('Event Title *').fill('Geometry, chapter 2');
    await d.getByLabel('Start Time *').fill('11:30');
    await d.getByRole('button', { name: '90m' }).click();
    await d.getByRole('button', { name: 'Save changes' }).click();
    await expect(d).toHaveCount(0); // saved: the dialog closes
    await expect(page.getByRole('article', { name: /Geometry, chapter 2/ })).toBeVisible();
    const saved = await (await mine(request, teacher)).call('GET', `/v1/events/${ev.id}`);
    expect(saved.body.title).toBe('Geometry, chapter 2');
    expect(new Date(saved.body.start).toISOString().slice(11, 16)).toBe('11:30');
    expect(Date.parse(saved.body.end) - Date.parse(saved.body.start)).toBe(90 * 60_000);
  });

  test('each student shows the class time on their own clock, when creating and when editing', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const sam = await seed(request, 'student', 'Sam Student');
    const set = await request.fetch(`${USERS_URL}/v1/me`, { method: 'PATCH', data: { timezone: 'Asia/Kolkata' }, headers: { authorization: `Bearer ${await tokenFor(request, sam)}` } });
    expect(set.status()).toBe(200);
    await (await mine(request, teacher)).create({ title: 'Algebra', start: inDays(1, 10), durationMinutes: 60, participants: [{ email: sam.email, userId: sam.id }] });
    const page = await openPage(context, request, teacher);

    await openForm(page);
    await field.date(page).fill(inDays(1, 10).slice(0, 10));
    await field.start(page).fill('10:00');
    await pickStudent(page, 'sam', /Sam Student/);
    await expect(chips(page).first()).toContainText('3:30 PM · Kolkata'); // 10:00 UTC is 15:30 in Kolkata
    await field.start(page).fill('12:00');
    await expect(chips(page).first()).toContainText('5:30 PM · Kolkata'); // follows the start time
    await page.getByRole('button', { name: 'Close panel' }).click();

    await page.getByRole('article', { name: /Algebra/ }).click();
    const d = page.getByRole('complementary', { name: 'Lesson details' });
    await expect(d.getByRole('listitem').filter({ hasText: 'Sam Student' })).toContainText('3:30 PM · Kolkata');
  });
});

test.describe('time-change requests from students', () => {
  test('approving onto a busy time shows the conflict, keeps the request, and the class does not move', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const [ann, ben] = [await seed(request, 'student', 'Ann Student'), await seed(request, 'student', 'Ben Student')];
    const t = await mine(request, teacher);
    const ev = await t.create({ title: 'Algebra', start: inDays(1, 10), durationMinutes: 60, participants: [{ email: ann.email, userId: ann.id }] });
    await t.create({ title: 'Busy slot', start: inDays(2, 15), durationMinutes: 60, participants: [{ email: ben.email, userId: ben.id }] });
    await calendarAs(request, await tokenFor(request, ann)).call('POST', `/v1/events/${ev.id}/change-requests`, { start: inDays(2, 15) });

    const page = await openPage(context, request, teacher);
    const card = page.getByRole('complementary', { name: 'My classes' }).getByRole('article', { name: /^Algebra,/ });
    await expect(card).toContainText('Time change requested');
    await card.getByRole('button', { name: 'Approve' }).click();
    await expect(page.locator('.err')).toContainText('overlaps');
    await expect(card).toContainText('Time change requested'); // still waiting for an answer
    expect((await t.call('GET', `/v1/events/${ev.id}`)).body.start).toBe(ev.start);
  });

  test('a student\'s decline note shows in the class details', async ({ context, request }) => {
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    const ann = await seed(request, 'student', 'Ann Student');
    const ev = await (await mine(request, teacher)).create({ title: 'Algebra', start: at(10), durationMinutes: 60, participants: [{ email: ann.email, userId: ann.id, name: ann.name }] });
    await calendarAs(request, await tokenFor(request, ann)).call('POST', `/v1/events/${ev.id}/respond`, { response: 'declined', note: 'Family trip' });
    const page = await openPage(context, request, teacher);
    await page.locator('.fc-event', { hasText: 'Algebra' }).click();
    await expect(page.getByRole('complementary', { name: 'Lesson details' })).toContainText('Ann Student declined: “Family trip”');
  });
});

test('a trial class a student asked for shows on the teacher calendar as a dashed 30-minute slot, and confirming turns it into the class', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const student = await seed(request, 'student', 'Sam Student');
  const asked = await calendarAs(request, await tokenFor(request, student)).call('POST', '/v1/trial-requests', { start: inDays(1, 20) });
  expect(asked.status, JSON.stringify(asked.body)).toBe(201);
  expect(asked.body.end).toBe(inDays(1, 20, 30).replace('Z', '.000Z'));

  const page = await openPage(context, request, teacher);
  if (new Date().getUTCDay() === 6) await page.getByRole('button', { name: 'Next' }).click().catch(() => page.locator('.toolbar button').last().click()); // tomorrow is in next week
  const slot = page.locator('.fc-event .tent', { hasText: 'Trial: Sam Student' });
  await expect(slot).toBeVisible();
  await expect(page.getByRole('region', { name: 'Free trial class requests' })).toContainText('Sam Student');

  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(slot).toHaveCount(0); // the request is done: the real class replaces it
  await expect(page.locator('.fc-event.cat-trial', { hasText: 'Free trial class' })).toBeVisible();
});

test('a trial class offers only 30 minutes; other session types choose freely', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const page = await openPage(context, request, teacher);
  await openForm(page);
  await page.getByRole('button', { name: 'Trial' }).click();
  await expect(page.getByRole('group', { name: 'Duration' }).getByRole('button')).toHaveText(['30m']); // only 30 minutes on offer
  await expect(field.duration(page, 30)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Coaching' }).click();
  await expect(page.getByRole('group', { name: 'Duration' }).getByRole('button')).toHaveCount(4); // other types choose freely again
});

/** The week view's column next to a day (the one on its right, or on its left for Saturday, the last column). */
/** The date box writes dates day first outside the US (these tests run in UTC); the form's own value is YYYY-MM-DD. */
const dmy = (iso: string) => iso.split('-').reverse().join('/');
const isoOf = (shown: string) => shown.split('/').reverse().join('-');
const neighbour = (ymd: string) => { const d = new Date(`${ymd}T00:00:00Z`).getUTCDay(); return d === 6 ? 5 : d + 1; };

test('the slot being booked is drawn on the calendar and follows the duration; a trial class is 30 minutes', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const page = await openPage(context, request, teacher);
  await openForm(page);
  const slot = page.locator('.fc-event.pending-slot');
  const height = async () => (await slot.boundingBox())!.height;
  await field.duration(page, 30).click();
  await expect(slot).toBeVisible();
  const half = await height();
  await field.duration(page, 90).click();
  await expect.poll(height).toBeGreaterThan(half * 2.5); // 90 minutes is three times 30
  await page.getByRole('button', { name: 'Trial' }).click();
  await expect.poll(height).toBeCloseTo(half, 0); // back to 30 minutes
  const day = isoOf(await field.date(page).inputValue());
  const before = await slot.boundingBox();
  const col = (await page.locator('.fc-timegrid-col[data-date]').nth(neighbour(day)).boundingBox())!;
  await page.mouse.move(before!.x + before!.width / 2, before!.y + 10);
  await page.mouse.down();
  await page.mouse.move(col.x + col.width / 2, before!.y + 10 - 76, { steps: 10 }); // another day, an hour or so earlier
  await page.mouse.up();
  await expect(field.date(page)).not.toHaveValue(dmy(day)); // dragging the slot moves the form's date
});

test('the slot being booked can be dragged to another time and day; the form follows', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const page = await openPage(context, request, teacher);
  await openForm(page);
  await field.duration(page, 30).click();
  const slot = page.locator('.fc-event.pending-slot');
  await expect(slot).toBeVisible();
  const [date, time] = [await field.date(page).inputValue(), await field.start(page).inputValue()];
  const box = (await slot.boundingBox())!;
  const hour = box.height * 2; // a 30 minute slot is half an hour tall
  const drag = async (dx: number, dy: number) => {
    const b = (await slot.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + dx / 2, b.y + b.height / 2 + dy / 2, { steps: 5 });
    await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps: 5 });
    await page.mouse.up();
  };
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  await drag(0, -hour); // about an hour earlier (snaps to 15 minutes), same day
  await expect.poll(async () => mins(time) - mins(await field.start(page).inputValue())).toBeGreaterThanOrEqual(45);
  await expect.poll(async () => mins(time) - mins(await field.start(page).inputValue())).toBeLessThanOrEqual(75);
  await expect(field.date(page)).toHaveValue(date);
  await drag(new Date(`${date}T00:00:00Z`).getUTCDay() === 6 ? -(box.width + 4) : box.width + 4, 0); // the next day over, same time
  await expect(field.date(page)).not.toHaveValue(date);
  await expect(slot).toHaveCount(1); // still one placeholder, now at the new place
});

test('after Change time on a trial request, the slot can be dragged too (a trial stays 30 minutes)', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const student = await seed(request, 'student', 'Sam Student');
  await calendarAs(request, await tokenFor(request, student)).call('POST', '/v1/trial-requests', { start: inDays(1, 20) });
  const page = await openPage(context, request, teacher);
  await page.getByRole('button', { name: 'Change time' }).click();
  const slot = page.locator('.fc-event.pending-slot');
  await expect(slot).toBeVisible();
  await page.waitForTimeout(400); // the calendar scrolls to the requested hour; wait for it to settle before dragging
  const date = await field.date(page).inputValue();
  const b = (await slot.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  const dx = new Date(`${date}T00:00:00Z`).getUTCDay() === 6 ? -1 : 1; // Saturday is the last column: go left
  await page.mouse.move(b.x + b.width / 2 + dx * 60, b.y + b.height / 2 + 1, { steps: 5 });
  await page.mouse.move(b.x + b.width / 2 + dx * (b.width + 4), b.y + b.height / 2 + 1, { steps: 5 });
  await page.mouse.up();
  await expect(field.date(page)).not.toHaveValue(date);
  await expect(field.duration(page, 30)).toHaveAttribute('aria-pressed', 'true');
});

test.describe('time zone from the browser', () => {
  test.use({ timezoneId: 'America/Denver' });
  test('the first signed-in page saves the browser time zone when the profile has none, and keeps a chosen one', async ({ context, request }) => {
    const mia = await seed(request, 'student', 'Mia Student');
    const zoneOf = async (u: User) => (await (await request.get(`${USERS_URL}/v1/me`, { headers: { authorization: `Bearer ${await tokenFor(request, u)}` } })).json()).timezone;
    expect(await zoneOf(mia)).toBeNull();
    const page = await openPage(context, request, mia);
    await expect.poll(() => zoneOf(mia)).toBe('America/Denver');

    const chosen = await seed(request, 'student', 'Kai Student');
    await request.fetch(`${USERS_URL}/v1/me`, { method: 'PATCH', data: { timezone: 'Asia/Kolkata' }, headers: { authorization: `Bearer ${await tokenFor(request, chosen)}` } });
    await openPage(context, request, chosen);
    await page.waitForTimeout(500);
    expect(await zoneOf(chosen)).toBe('Asia/Kolkata'); // never overwritten
  });
});

test.describe('date format follows the time zone', () => {
  test.describe('in India', () => {
    test.use({ timezoneId: 'Asia/Kolkata' });
    test('day first', async ({ context, request }) => {
      const teacher = await seed(request, 'teacher', 'Tess Teacher');
      const page = await openPage(context, request, teacher);
      await openForm(page);
      const [y, m, d] = todayUtc().split('-'); // today, so the slot is in the week the calendar shows
      await field.date(page).fill(`${y}-${m}-${d}`); // ISO is accepted too; once the box is left it shows the local format
      await field.date(page).blur();
      await expect(field.date(page)).toHaveValue(`${d}/${m}/${y}`);
      await expect(field.date(page)).toHaveAttribute('placeholder', 'DD/MM/YYYY');
      await field.date(page).fill(`${d}/${m}/${y}`);
      await field.date(page).blur();
      await expect(field.date(page)).toHaveValue(`${d}/${m}/${y}`);
      await expect(page.locator('.pending-slot')).toBeVisible(); // the typed date reached the form: the slot moved to that day
    });
  });
  test.describe('in the US', () => {
    test.use({ timezoneId: 'America/New_York' });
    test('month first', async ({ context, request }) => {
      const teacher = await seed(request, 'teacher', 'Tess Teacher');
      const page = await openPage(context, request, teacher);
      await openForm(page);
      const [y, m, d] = todayUtc().split('-');
      await field.date(page).fill(`${y}-${m}-${d}`);
      await field.date(page).blur();
      await expect(field.date(page)).toHaveValue(`${m}/${d}/${y}`);
      await expect(field.date(page)).toHaveAttribute('placeholder', 'MM/DD/YYYY');
    });
  });
});

test('a class a student asked this mentor for shows as a dashed slot; approving creates the class with a meeting link', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const student = await seed(request, 'student', 'Sam Student');
  const asked = await calendarAs(request, await tokenFor(request, student)).call('POST', '/v1/class-requests', { teacher: { id: teacher.id, email: teacher.email, name: 'Tess Teacher' }, start: inDays(1, 20), note: 'Fractions' });
  expect(asked.status, JSON.stringify(asked.body)).toBe(201);

  const page = await openPage(context, request, teacher);
  if (new Date().getUTCDay() === 6) await page.locator('.toolbar button').last().click(); // tomorrow is in next week
  const panel = page.getByRole('region', { name: 'Class requests', exact: true });
  await expect(panel).toContainText('Sam Student');
  await expect(panel).toContainText('Fractions');
  const slot = page.locator('.fc-event .tent', { hasText: 'Requested: Sam Student' });
  await expect(slot).toBeVisible();

  await panel.getByRole('button', { name: 'Approve' }).click();
  await expect(slot).toHaveCount(0); // done: the real class replaces it
  await expect(panel).toHaveCount(0);
  const events = await calendarAs(request, await tokenFor(request, teacher)).call('GET', `/v1/events?from=${encodeURIComponent(inDays(0, 0))}&to=${encodeURIComponent(inDays(3, 0))}`);
  const made = events.body.events.find((e: any) => e.title === '1:1 class');
  expect(made?.meetingUrl, 'a meeting link').toBeTruthy();
  expect(made.participants.map((p: any) => p.email)).toEqual([student.email]);
});

test('a mentor can decline a class request with a note, and it leaves the list', async ({ context, request }) => {
  const teacher = await seed(request, 'teacher', 'Tess Teacher');
  const student = await seed(request, 'student', 'Sam Student');
  await calendarAs(request, await tokenFor(request, student)).call('POST', '/v1/class-requests', { teacher: { id: teacher.id, email: teacher.email, name: 'Tess Teacher' }, start: inDays(1, 20) });
  const page = await openPage(context, request, teacher);
  const panel = page.getByRole('region', { name: 'Class requests', exact: true });
  await panel.getByRole('button', { name: 'Decline' }).click();
  await panel.getByLabel('Note to the student (optional)').fill('Fully booked');
  await panel.getByRole('button', { name: 'Send decline' }).click();
  await expect(panel).toHaveCount(0);
  const mine = await calendarAs(request, await tokenFor(request, student)).call('GET', '/v1/class-requests/mine');
  expect(mine.body.requests.map((r: any) => [r.status, r.declineNote])).toEqual([['declined', 'Fully booked']]);
});

test.describe('on a phone', () => {
  test('tapping an empty slot starts a new lesson there, and tapping a class opens it', async ({ browser, request }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, locale: 'en-US', timezoneId: 'UTC' });
    const teacher = await seed(request, 'teacher', 'Tess Teacher');
    await (await calendarAs(request, await tokenFor(request, teacher))).create({ title: 'Algebra', start: at(10), durationMinutes: 60 });
    const page = await openPage(context, request, teacher);

    const event = page.locator('.fc-event', { hasText: 'Algebra' });
    await event.scrollIntoViewIfNeeded();
    const e = await event.boundingBox();
    await page.touchscreen.tap(e!.x + e!.width / 2, e!.y + e!.height / 2);
    await expect(page.getByRole('complementary', { name: 'Lesson details' })).toBeVisible();
    await page.getByRole('button', { name: 'Close panel' }).click();

    const lane = page.locator('.fc-timegrid-slot-lane[data-time="14:00:00"]');
    await lane.scrollIntoViewIfNeeded();
    const [col, slot] = [await page.locator('.fc-timegrid-col.fc-day-today').boundingBox(), await lane.boundingBox()];
    await page.touchscreen.tap(col!.x + col!.width / 2, slot!.y + 4);
    await expect(page.getByRole('complementary', { name: 'New lesson' })).toBeVisible();
    await expect(field.start(page)).toHaveValue('14:00');
    await context.close();
  });
});
