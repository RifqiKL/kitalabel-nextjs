"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field } from "@/components/ui/field";
import { loginAccount } from "@/lib/wp-api";
import { refreshCart } from "@/hooks/useCart";
import { loginSchema, type LoginSchema } from "@/models/login";

export default function LoginPage() {
    return (
        <Suspense fallback={<p className="p-8 text-sm">Memuat halaman masuk…</p>}>
            <LoginForm />
        </Suspense>
    );
}

function LoginForm() {
    const router = useRouter();
    const params = useSearchParams();
    const [showPassword, setShowPassword] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [busy, setBusy] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "", remember: true },
    });

    const onSubmit = async (data: LoginSchema) => {
        setBusy(true);
        setSubmitError("");
        try {
            await loginAccount(data.email, data.password, data.remember);
            await refreshCart();
            router.push(params.get("next") || "/dashboard");
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : "Login gagal.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="grid min-h-screen grid-cols-2 max-[900px]:grid-cols-1">
            <div className="flex min-w-0 flex-col px-8 py-6 max-[900px]:px-4 max-[900px]:pt-4 max-[900px]:pb-5">
                <div className="flex items-center justify-between gap-4">
                    <Link href="/" aria-label="KitaLabel beranda">
                        <Image src="/logo.webp" alt="KitaLabel" width={150} height={34} className="h-[34px] w-[150px] object-contain object-left max-[900px]:h-[30px] max-[900px]:w-[132px]" />
                    </Link>
                    <Link href="/" className="inline-flex min-h-10 items-center text-[13px] font-semibold text-black hover:text-[#BA4C00] hover:underline hover:underline-offset-[3px]">Kembali belanja</Link>
                </div>

                <div className="mx-auto my-auto flex w-full max-w-[384px] flex-col gap-4 py-7 max-[900px]:mt-0 max-[900px]:pt-8">
                    <div>
                        <h1 className="text-[clamp(30px,3vw,40px)] leading-[1.15] font-bold tracking-[-1.2px]">Masuk</h1>
                        <p className="mt-2 text-sm leading-[22px] text-[#333]">
                            Belum punya akun?{" "}
                            <Link href="/register" className="text-sm font-semibold text-[#BA4C00] underline">Daftar</Link>
                        </p>
                    </div>

                    <button type="button" className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-[#D9DCE1] bg-white text-sm font-semibold hover:border-black hover:bg-[#FAFAFA]">
                        <svg className="size-[19px]" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h6a5.1 5.1 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2z"></path><path fill="#34A853" d="M12 23c3 0 5.5-1 7.4-2.7l-3.6-2.8c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.3-1.9-6.2-4.6H2.1v2.8A11 11 0 0 0 12 23z"></path><path fill="#FBBC05" d="M5.8 14a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 9.9L5.8 14z"></path><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A10.9 10.9 0 0 0 2.1 7l3.7 2.9C6.7 7.2 9.1 5.4 12 5.4z"></path></svg>
                        Lanjut dengan Google
                    </button>

                    <div className="flex items-center gap-3 text-xs text-[#626675] before:h-px before:flex-1 before:bg-[#E8EAED] before:content-[''] after:h-px after:flex-1 after:bg-[#E8EAED] after:content-['']">
                        <span>atau pakai email</span>
                    </div>

                    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
                        <Field
                            label="Email atau username"
                            icon={Mail}
                            type="text"
                            autoComplete="username"
                            placeholder="nama@email.com"
                            error={errors.email?.message}
                            {...register("email")}
                        />
                        <Field
                            label="Kata sandi"
                            icon={Lock}
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Kata sandimu"
                            error={errors.password?.message}
                            trailing={
                                <button
                                    type="button"
                                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                                    aria-pressed={showPassword}
                                    onClick={() => setShowPassword((open) => !open)}
                                    className="absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-[10px] text-[#626675] hover:bg-[#F6F6F6] hover:text-black aria-pressed:bg-[#FFF4E6] aria-pressed:text-black"
                                >
                                    {showPassword ? <EyeOff aria-hidden="true" strokeWidth={1.8} className="size-[18px]" /> : <Eye aria-hidden="true" strokeWidth={1.8} className="size-[18px]" />}
                                </button>
                            }
                            {...register("password")}
                        />

                        <div className="-mt-1 flex flex-wrap items-center justify-between gap-2">
                            <label className="flex min-h-8 cursor-pointer items-center gap-2 text-[13px]">
                                <input type="checkbox" className="size-4 accent-[#FF8A00]" {...register("remember")} />
                                Ingat saya
                            </label>
                            <button type="button" className="text-[13px] font-semibold underline">Lupa kata sandi?</button>
                        </div>

                        {submitError && <p role="alert" className="text-sm text-[#B42318]">{submitError}</p>}
                        <button type="submit" disabled={busy} className="h-[52px] w-full rounded-full bg-[#FF8A00] text-[15px] font-semibold text-black hover:bg-[#E67C00] hover:shadow-[0_8px_20px_-6px_rgba(255,138,0,0.55)] disabled:opacity-50">{busy ? "Memproses…" : "Masuk"}</button>
                    </form>
                </div>

                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-[#626675] max-[900px]:justify-center">
                    <a href="https://api.whatsapp.com/send/?phone=628118588583&text=Halo%20tim%20KitaLabel%2C%20saya%20butuh%20bantuan%20masuk%20ke%20akun." target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center hover:text-black hover:underline hover:underline-offset-[3px]">Butuh bantuan? Chat tim kami</a>
                    <a href="https://www.kitalabel.com/privacy-policy/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center hover:text-black hover:underline hover:underline-offset-[3px]">Kebijakan privasi</a>
                </div>
            </div>

            <div className="p-3 max-[900px]:hidden">
                <div className="relative h-full rounded-4xl bg-linear-to-r from-[#0611af] via-[#0916cf] to-[#0E1DF1] p-12.5 overflow-clip">
                    <div className="flex max-w-[480px] flex-col gap-4">
                        <p className="text-[40px] leading-[44px] font-bold text-white">Labelmu tersimpan. Tinggal pesan lagi.</p>
                        <p className="text-white">Lacak produksi, ganti file, dan ulangi pesanan dari satu akun.</p>
                    </div>
                    
                    <Image src="/login/1.webp" alt="Login" width={520} height={100} className="absolute animate-[float_10s_linear_infinite] xl:max-w-[520px] max-w-[400px] xl:top-52 xl:-right-4 top-80 -right-16" />
                    <Image src="/login/2.webp" alt="Login" width={220} height={100} className="absolute animate-[float_10s_linear_infinite] xl:max-w-[220px] max-w-[160px] xl:top-88 xl:left-38 top-124 left-16" />
                    <Image src="/login/3.webp" alt="Login" width={360} height={100} className="absolute animate-[float_10s_linear_infinite] xl:max-w-[360px] max-w-[240px] xl:bottom-10 xl:right-18 bottom-20 right-16" />
                    <Image src="/login/4.webp" alt="Login" width={280} height={100} className="absolute animate-[float_10s_linear_infinite] xl:max-w-[280px] max-w-[200px] xl:bottom-10 xl:left-18 bottom-8 left-10" />

                </div>
            </div>
        </div>
    );
}
