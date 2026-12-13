import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    return ['127.0.0.1','localhost'].includes(url.hostname)||['data:','blob:'].includes(url.protocol)?route.continue():route.abort('blockedbyclient');
  });
});
test('fixture event create, WhatsApp configuration, publish, edit, unpublish, complete',async({page,request},info)=>{
  await page.goto('/admin/login');await page.waitForLoadState('networkidle');await page.locator('#admin-email').fill('editor@example.invalid');await page.locator('#admin-password').fill('fixture-password-only');await page.getByRole('button',{name:'Sign In',exact:true}).click();await expect(page).toHaveURL(/\/admin$/);
  await page.goto('/admin/events/new');await page.waitForLoadState('networkidle');await expect(page.getByRole('button',{name:'Bold'})).toBeVisible();
  await page.locator('#ev-title').fill(`Lifecycle fixture ${info.project.name}`);await expect(page.locator('#ev-slug')).toHaveValue(`lifecycle-fixture-${info.project.name}`);
  await page.locator('#ev-date').fill('2099-05-20');await page.locator('#ev-whatsapp-group').fill('https://chat.whatsapp.com/LifecycleFixtureOnly');
  await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page).toHaveURL(/\/admin\/events\/[0-9a-f-]{36}$/);
  const eventId=page.url().split('/').pop();
  const row=async()=>{const state=await(await request.get('http://127.0.0.1:54325/__control')).json();return state.db.events.find((e:{id:string})=>e.id===eventId);};
  expect((await row()).status).toBe('draft');expect((await row()).whatsapp_group_url).toBe('https://chat.whatsapp.com/LifecycleFixtureOnly');
  await page.getByRole('button',{name:'Publish Now',exact:true}).click();await expect.poll(async()=>(await row()).status).toBe('published');
  await page.locator('#ev-title').fill(`Edited fixture ${info.project.name}`);await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect.poll(async()=>(await row()).title).toBe(`Edited fixture ${info.project.name}`);
  const slug=(await row()).slug;await page.goto(`/events/${slug}`);await expect(page.getByRole('link',{name:'Join WhatsApp to register'})).toBeVisible();
  await page.goto(`/admin/events/${eventId}`);await page.getByRole('button',{name:'Unpublish',exact:true}).click();await expect.poll(async()=>(await row()).status).toBe('draft');
  await page.getByRole('button',{name:'Complete',exact:true}).click();await expect.poll(async()=>(await row()).status).toBe('completed');
});
