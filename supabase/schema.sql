-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.orders (
  order_id          text primary key,
  created_at        timestamptz not null default now(),
  customer_name     text not null,
  phone             text not null,
  alternative_phone text,
  governorate       text not null,
  city              text not null,
  address           text not null,
  quantity          int not null,
  original_price    numeric(10,2) not null,
  discount_percent  numeric(5,2) not null,
  discount_amount   numeric(10,2) not null,
  final_price       numeric(10,2) not null,
  payment_method    text not null default 'Cash on Delivery',
  status            text not null default 'Pending',
  notes             text
);

-- No policies on purpose: visitors cannot read, change or delete orders.
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;

-- The only way in for the website. Prices are decided here, not by the browser.
create or replace function public.create_order(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_unit_price constant numeric := 399;  -- keep in sync with productConfig.js
  c_totals     constant jsonb := '{"1":399,"2":749,"3":1099,"4":1399,"5":1599}';
  c_governorates constant text[] := array[
    'Cairo', 'Giza', 'Alexandria', 'Dakahlia', 'Red Sea', 'Beheira',
    'Fayoum', 'Gharbia', 'Ismailia', 'Menofia', 'Minya', 'Qalyubia',
    'New Valley', 'Suez', 'Aswan', 'Assiut', 'Beni Suef', 'Port Said',
    'Damietta', 'Sharkia', 'South Sinai', 'Kafr El Sheikh', 'Matrouh', 'Luxor',
    'Qena', 'North Sinai', 'Sohag', 'القاهرة', 'الجيزة', 'الإسكندرية',
    'الدقهلية', 'البحر الأحمر', 'البحيرة', 'الفيوم', 'الغربية', 'الإسماعيلية',
    'المنوفية', 'المنيا', 'القليوبية', 'الوادي الجديد', 'السويس', 'أسوان',
    'أسيوط', 'بني سويف', 'بورسعيد', 'دمياط', 'الشرقية', 'جنوب سيناء',
    'كفر الشيخ', 'مطروح', 'الأقصر', 'قنا', 'شمال سيناء', 'سوهاج'
  ];
  v_id       text := p->>'orderId';
  v_name     text := btrim(coalesce(p->>'customerName', ''));
  v_phone    text := coalesce(p->>'phone', '');
  v_alt      text := coalesce(p->>'alternativePhone', '');
  v_gov      text := btrim(coalesce(p->>'governorate', ''));
  v_city     text := btrim(coalesce(p->>'city', ''));
  v_address  text := btrim(coalesce(p->>'address', ''));
  v_notes    text := btrim(coalesce(p->>'notes', ''));
  v_qty      text := p->>'quantity';
  v_mobile   constant text := '^(\+20|0020|0)?1[0125][0-9]{8}$';
  v_final    numeric;
  v_original numeric;
  v_discount numeric;
  v_percent  numeric;
  v_error    text;
begin
  v_error := case
    when coalesce(p->>'website', '') <> '' then 'Invalid order details.'
    when v_id is null or v_id !~ '^[a-zA-Z0-9-]{8,80}$' then 'Invalid order reference.'
    when length(v_name) not between 2 and 120 then 'Enter a valid customer name.'
    when v_phone !~ v_mobile then 'Enter a valid Egyptian mobile number.'
    when v_alt <> '' and v_alt !~ v_mobile then 'Enter a valid alternative mobile number.'
    when not (v_gov = any (c_governorates)) then 'Enter a valid governorate.'
    when length(v_city) not between 2 and 100 then 'Enter a valid city or district.'
    when length(v_address) not between 8 and 500 then 'Enter a complete delivery address.'
    when length(v_notes) > 500 then 'Additional notes are too long.'
    when v_qty is null or not (c_totals ? v_qty) then 'Choose a valid quantity.'
  end;
  if v_error is not null then
    return jsonb_build_object('success', false, 'error', v_error);
  end if;

  v_final    := (c_totals->>v_qty)::numeric;
  v_original := c_unit_price * v_qty::int;
  v_discount := v_original - v_final;
  v_percent  := round(v_discount / v_original * 100, 2);

  -- Reject a page showing old prices, so the customer never pays a surprise total.
  if p->'finalPrice' is distinct from to_jsonb(v_final) then
    return jsonb_build_object('success', false,
      'error', 'The selected offer is no longer valid. Refresh and try again.');
  end if;

  insert into public.orders (order_id, customer_name, phone, alternative_phone,
    governorate, city, address, quantity, original_price, discount_percent,
    discount_amount, final_price, notes)
  values (v_id, v_name, v_phone, nullif(v_alt, ''), v_gov, v_city, v_address,
    v_qty::int, v_original, v_percent, v_discount, v_final, nullif(v_notes, ''))
  on conflict (order_id) do nothing;  -- a retry does not create a second order

  return jsonb_build_object('success', true, 'orderId', v_id);
end;
$$;

revoke all on function public.create_order(jsonb) from public;
grant execute on function public.create_order(jsonb) to anon;
