"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import { useSession, useT } from "@/components/Providers";
import { MAP_DEFAULTS, type FoodSpotPin } from "@/lib/map";
import { parseGoogleMapsUrl } from "@/lib/googleMaps";
import {
  Alert,
  Button,
  Card,
  CardBody,
  Field,
  Input,
  LedgerLabel,
  MoneyInput,
  PageBackLink,
  Select,
  Textarea,
} from "@/components/ui";
import { loginHref } from "@/lib/returnTo";

export default function BanDoThemQuanPage() {
  const t = useT();
  const router = useRouter();
  const { bootstrap } = useSession();
  const [name, setName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [priceVnd, setPriceVnd] = React.useState("");
  const [note, setNote] = React.useState("");
  const [clusterSlug, setClusterSlug] = React.useState<"hanoi" | "saigon">("hanoi");
  const [lat, setLat] = React.useState<number | null>(MAP_DEFAULTS.hanoi.lat);
  const [lng, setLng] = React.useState<number | null>(MAP_DEFAULTS.hanoi.lng);
  const [hasExactPin, setHasExactPin] = React.useState(false);
  const [geoError, setGeoError] = React.useState<string | null>(null);
  const [mapLink, setMapLink] = React.useState("");
  const [linkStatus, setLinkStatus] = React.useState<{ tone: "ok" | "err"; text: string } | null>(null);

  function handleCityChange(next: "hanoi" | "saigon") {
    setClusterSlug(next);
    if (!hasExactPin) {
      const preset = next === "saigon" ? MAP_DEFAULTS.hcm : MAP_DEFAULTS.hanoi;
      setLat(preset.lat);
      setLng(preset.lng);
    }
  }

  const resolveLink = useMutation({
    mutationFn: (url: string) =>
      api.post<{
        lat: number;
        lng: number;
        name: string | null;
        suggestedCluster: "hanoi" | "saigon";
      }>("/food/resolve-map-link", { url }),
    onSuccess: (res) => {
      setLat(res.lat);
      setLng(res.lng);
      setHasExactPin(true);
      setClusterSlug(res.suggestedCluster);
      if (res.name && !name.trim()) setName(res.name);
      setGeoError(null);
      setLinkStatus({ tone: "ok", text: t("map.googleLinkSuccess") });
    },
    onError: () => {
      setLinkStatus({ tone: "err", text: t("map.googleLinkInvalid") });
    },
  });

  function applyGoogleLink() {
    const trimmed = mapLink.trim();
    if (!trimmed) return;
    setLinkStatus(null);
    const local = parseGoogleMapsUrl(trimmed);
    if (local) {
      setLat(local.lat);
      setLng(local.lng);
      setHasExactPin(true);
      setClusterSlug(local.lat < 16 ? "saigon" : "hanoi");
      if (local.name && !name.trim()) setName(local.name);
      setGeoError(null);
      setLinkStatus({ tone: "ok", text: t("map.googleLinkSuccess") });
      return;
    }
    resolveLink.mutate(trimmed);
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoError(t("map.geolocationUnavailable"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoError(null);
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setHasExactPin(true);
      },
      () => setGeoError(t("map.geolocationDenied")),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  }

  const submit = useMutation({
    mutationFn: () =>
      api.post<FoodSpotPin>("/food/spots", {
        name: name.trim(),
        address: address.trim(),
        lat: lat!,
        lng: lng!,
        priceVnd,
        clusterSlug,
        note: note.trim() || undefined,
      }),
    onSuccess: (pin) => {
      router.push(`/food/spot/${pin.id}`);
    },
  });

  if (!bootstrap) {
    return (
      <Card>
        <CardBody className="space-y-3">
          <p className="text-sm text-ink-soft">{t("map.loginToContribute")}</p>
          <Link href={loginHref("/food/add")}>
            <Button size="sm">{t("nav.signIn")}</Button>
          </Link>
        </CardBody>
      </Card>
    );
  }

  const canSubmit =
    name.trim().length >= 2 &&
    address.trim().length >= 5 &&
    priceVnd.length > 0 &&
    lat != null &&
    lng != null;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="space-y-2">
        <LedgerLabel>{t("nav.map")}</LedgerLabel>
        <h1 className="text-2xl">{t("map.contributeTitle")}</h1>
        <p className="text-sm text-ink-soft">{t("map.contributeDescription")}</p>
      </header>

      <Card>
        <CardBody className="space-y-4">
          <Field label={t("map.googleLinkLabel")} htmlFor="spot-google-link">
            <div className="flex gap-2">
              <Input
                id="spot-google-link"
                type="url"
                value={mapLink}
                onChange={(e) => setMapLink(e.target.value)}
                placeholder={t("map.googleLinkPlaceholder")}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={applyGoogleLink}
                loading={resolveLink.isPending}
                disabled={!mapLink.trim()}
              >
                {t("map.googleLinkApply")}
              </Button>
            </div>
            {linkStatus && (
              <p className={linkStatus.tone === "ok" ? "mt-1 text-xs text-moss-700" : "mt-1 text-xs text-caution"}>
                {linkStatus.text}
              </p>
            )}
          </Field>

          <Field label={t("map.contributeCity")} htmlFor="cluster">
            <Select
              id="cluster"
              value={clusterSlug}
              onChange={(e) => handleCityChange(e.target.value as "hanoi" | "saigon")}
            >
              <option value="hanoi">{t("map.area.hanoi")}</option>
              <option value="saigon">{t("map.area.hcm")}</option>
            </Select>
          </Field>

          <Field label={t("map.contributeName")} htmlFor="spot-name">
            <Input id="spot-name" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>

          <Field label={t("map.contributeAddress")} htmlFor="spot-address">
            <Input id="spot-address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </Field>

          <Field label={t("wallet.eat.pricePaid")} htmlFor="spot-price" hint={t("map.contributePriceHint")}>
            <MoneyInput id="spot-price" value={priceVnd} onChange={setPriceVnd} />
          </Field>

          <Field label={t("map.contributeNote")} htmlFor="spot-note">
            <Textarea id="spot-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={useMyLocation}>
              {t("map.nearMe")}
            </Button>
            {lat != null && lng != null && (
              <span className="self-center text-xs text-ink-faint">
                {lat.toFixed(4)}, {lng.toFixed(4)}
              </span>
            )}
          </div>
          {geoError && <p className="text-xs text-caution">{geoError}</p>}
          {submit.isError && (
            <Alert tone="critical">
              {submit.error instanceof ApiError ? submit.error.message : t("error.network")}
            </Alert>
          )}

          <Button onClick={() => submit.mutate()} loading={submit.isPending} disabled={!canSubmit}>
            {t("map.contributeSubmit")}
          </Button>
        </CardBody>
      </Card>

      <PageBackLink href="/food">{t("map.backToMap")}</PageBackLink>
    </div>
  );
}
