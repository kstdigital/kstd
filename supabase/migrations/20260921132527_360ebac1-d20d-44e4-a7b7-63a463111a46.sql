CREATE TABLE public.vessels (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mmsi text NOT NULL UNIQUE,
  imo text,
  name text,
  callsign text,
  ship_type text,
  flag text,
  latitude double precision,
  longitude double precision,
  speed double precision,
  course double precision,
  heading double precision,
  navigation_status text,
  destination text,
  eta text,
  draught double precision,
  length double precision,
  width double precision,
  last_updated timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vessels_last_updated_idx ON public.vessels (last_updated DESC);
CREATE INDEX vessels_ship_type_idx ON public.vessels (ship_type);
CREATE INDEX vessels_name_idx ON public.vessels (name);

GRANT SELECT ON public.vessels TO anon;
GRANT SELECT ON public.vessels TO authenticated;
GRANT ALL ON public.vessels TO service_role;
ALTER TABLE public.vessels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vessels are publicly viewable" ON public.vessels FOR SELECT USING (true);

CREATE TRIGGER update_vessels_updated_at BEFORE UPDATE ON public.vessels
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.vessel_positions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vessel_id uuid NOT NULL REFERENCES public.vessels(id) ON DELETE CASCADE,
  mmsi text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  speed double precision,
  course double precision,
  heading double precision,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vessel_positions_vessel_time_idx ON public.vessel_positions (vessel_id, recorded_at DESC);

GRANT SELECT ON public.vessel_positions TO anon;
GRANT SELECT ON public.vessel_positions TO authenticated;
GRANT ALL ON public.vessel_positions TO service_role;
ALTER TABLE public.vessel_positions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vessel positions are publicly viewable" ON public.vessel_positions FOR SELECT USING (true);

CREATE TABLE public.ports (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  country text NOT NULL,
  locode text,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  radius_km integer NOT NULL DEFAULT 25,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX ports_name_country_idx ON public.ports (lower(name), lower(country));

GRANT SELECT ON public.ports TO anon;
GRANT SELECT ON public.ports TO authenticated;
GRANT ALL ON public.ports TO service_role;
ALTER TABLE public.ports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ports are publicly viewable" ON public.ports FOR SELECT USING (true);

CREATE TRIGGER update_ports_updated_at BEFORE UPDATE ON public.ports
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ports (name, country, locode, latitude, longitude, radius_km) VALUES
  ('Lagos', 'Nigeria', 'NGLOS', 6.4390, 3.4055, 30),
  ('Apapa', 'Nigeria', 'NGAPP', 6.4472, 3.3617, 20),
  ('Tin Can Island', 'Nigeria', 'NGTIN', 6.4394, 3.3383, 20),
  ('Lekki', 'Nigeria', 'NGLEK', 6.4167, 4.0167, 25),
  ('Onne', 'Nigeria', 'NGONN', 4.6667, 7.1500, 25),
  ('Port Harcourt', 'Nigeria', 'NGPHC', 4.7667, 7.0000, 25),
  ('Warri', 'Nigeria', 'NGWAR', 5.5167, 5.7500, 25),
  ('Calabar', 'Nigeria', 'NGCBQ', 4.9667, 8.3167, 25),
  ('Tema', 'Ghana', 'GHTEM', 5.6333, 0.0167, 25),
  ('Accra', 'Ghana', 'GHACC', 5.5333, -0.2000, 25),
  ('Lome', 'Togo', 'TGLFW', 6.1167, 1.2833, 25),
  ('Cotonou', 'Benin', 'BJCOO', 6.3500, 2.4333, 25),
  ('Abidjan', 'Cote d''Ivoire', 'CIABJ', 5.2667, -4.0167, 25);

CREATE TABLE public.ais_status (
  id text NOT NULL PRIMARY KEY DEFAULT 'current',
  provider text NOT NULL DEFAULT 'mock',
  connection_state text NOT NULL DEFAULT 'idle',
  coverage text NOT NULL DEFAULT 'West Africa / Gulf of Guinea',
  vessels_tracked integer NOT NULL DEFAULT 0,
  messages_last_run integer NOT NULL DEFAULT 0,
  last_message_at timestamptz,
  last_connected_at timestamptz,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ais_status TO anon;
GRANT SELECT ON public.ais_status TO authenticated;
GRANT ALL ON public.ais_status TO service_role;
ALTER TABLE public.ais_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "AIS status is publicly viewable" ON public.ais_status FOR SELECT USING (true);

INSERT INTO public.ais_status (id) VALUES ('current');
