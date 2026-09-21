-- lovable-cron-fallback-reviewed: ship positions come from an external AIS feed over HTTP, which cannot be fetched in SQL; 5-minute polling (288 runs/day) is the lowest cadence that keeps the live map current, and the user was told the run count and cost.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.unschedule(jobname) from cron.job where jobname in ('kingmarine-ais-collect','kst-overdue-reminders');

select cron.schedule(
  'kingmarine-ais-collect',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://kstd.lovable.app/api/public/ais-collect',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer 60a76dea44364e7a4ed8a7b2bc3ad308901f37e466a9076f'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $$
);

select cron.schedule(
  'kst-overdue-reminders',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://kstd.lovable.app/api/public/send-due-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer 60a76dea44364e7a4ed8a7b2bc3ad308901f37e466a9076f'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $$
);