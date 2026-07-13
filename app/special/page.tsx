'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Script from 'next/script'

declare global {
	interface Window {
		truegateSdk: any
	}
}

export default function SpecialPage() {
	const [email, setEmail] = useState('')
	const [timerText, setTimerText] = useState('10 : 00')
	const [errorMsg, setErrorMsg] = useState('')
	const [isSuccess, setIsSuccess] = useState(false)
	const [isPayDisabled, setIsPayDisabled] = useState(true)
	const [payBtnText, setPayBtnText] = useState('PAY')

	// НОВЫЙ СТЕЙТ ДЛЯ БЛОКИРОВКИ EMAIL
	const [isEmailLocked, setIsEmailLocked] = useState(false)

	const sdkInitRef = useRef(false)
	const submitCardRef = useRef<any>(null)

	// НОВЫЙ РЕФ ДЛЯ ХРАНЕНИЯ SDK (чтобы убивать его при ошибке)
	const sdkInstanceRef = useRef<any>(null)

	useEffect(() => {
		// useEffect выполняется только в браузере, так что здесь sessionStorage безопасен
		const savedEmail = sessionStorage.getItem('userEmail')

		if (!savedEmail) {
			window.location.replace('/home-email')
		} else {
			setEmail(savedEmail)
			setIsEmailLocked(true) // Блокируем инпут
			preparePayment(savedEmail)
		}
	}, [])

	// ==========================================
	// ЛОГИКА ТАЙМЕРА
	// ==========================================
	useEffect(() => {
		let totalSeconds = 600
		const timer = setInterval(() => {
			if (totalSeconds <= 0) {
				clearInterval(timer)
				return
			}
			totalSeconds--
			const m = Math.floor(totalSeconds / 60)
				.toString()
				.padStart(2, '0')
			const s = (totalSeconds % 60).toString().padStart(2, '0')
			setTimerText(`${m} : ${s}`)
		}, 1000)

		return () => clearInterval(timer)
	}, [])

	// ==========================================
	// ПОДГОТОВКА ПЛАТЕЖА С ПОДДЕРЖКОЙ REFRESH
	// ==========================================
	const preparePayment = async (targetEmail: string, forceRefresh = false) => {
		if (sdkInitRef.current && !forceRefresh) return
		sdkInitRef.current = true

		try {
			const response = await fetch(
				'https://wa-adminn.com/api/v1/subscription-payment-widget/',
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						subscription_type_code: 'trial_month',
						email: targetEmail,
					}),
				},
			)

			const data = await response.json()

			if (
				!response.ok ||
				!data.payment_widget ||
				!data.payment_widget.transactionId
			) {
				throw new Error('Failed to get transaction ID')
			}

			// Передаем targetEmail дальше, чтобы знать, кого рестартовать при ошибке
			await initTruegateSDK(data.payment_widget.transactionId, targetEmail)
		} catch (error) {
			setErrorMsg('Error loading payment form. Refresh page.')
			sdkInitRef.current = false
		}
	}

	// ==========================================
	// ИНИЦИАЛИЗАЦИЯ И УНИЧТОЖЕНИЕ SDK
	// ==========================================
	const initTruegateSDK = async (
		transactionId: string,
		targetEmail: string,
	) => {
		await new Promise<void>(resolve => {
			if (window.truegateSdk) resolve()
			else {
				window.addEventListener('message', e => {
					if (e.data && e.data.type === 'SDK_READY') resolve()
				})
			}
		})

		// 1. УБИВАЕМ СТАРЫЙ SDK, ЕСЛИ ОН ЕСТЬ
		if (sdkInstanceRef.current) {
			if (typeof sdkInstanceRef.current.destroy === 'function') {
				try {
					sdkInstanceRef.current.destroy()
				} catch (e) {
					console.warn('Destroy error:', e)
				}
			}
			sdkInstanceRef.current = null
			submitCardRef.current = null
		}

		// 2. СОЗДАЕМ НОВЫЙ SDK
		const sdkInstance = new window.truegateSdk({
			id: 'payment-instance',
			transactionId: transactionId,
			env: 'PROD',
		})

		sdkInstance.on('PAYMENT_STATUS', (payload: any) => {
			if (payload.details.status === 'SUCCESS') {
				setIsSuccess(true)
				setErrorMsg('🎉 Payment successful! Redirecting...')
				setTimeout(() => (window.location.href = '/thankyou'), 1500)
			} else if (payload.details.status === 'FAILED') {
				// 3. ПРИ ОШИБКЕ БЛОКИРУЕМ КНОПКУ И ПЕРЕСОЗДАЕМ ФОРМУ ЧЕРЕЗ 1.5 СЕК
				setErrorMsg('Payment declined. Generating a new secure form...')
				setIsPayDisabled(true)
				setPayBtnText('Reloading...')

				setTimeout(() => {
					setErrorMsg('')
					preparePayment(targetEmail, true) // Вызываем рестарт с флагом forceRefresh
				}, 1500)
			}
		})

		sdkInstance.on('PAYMENT_ERROR', () => {
			setErrorMsg('Error processing payment. Please check card details.')
			resetPayButton()
		})

		await sdkInstance.init()

		// 4. СОХРАНЯЕМ ИНСТАНС ДЛЯ БУДУЩЕГО УДАЛЕНИЯ
		sdkInstanceRef.current = sdkInstance

		try {
			// Очищаем DOM (на случай если старые iframe зависли)
			const numEl = document.getElementById('card-number')
			const expEl = document.getElementById('card-expiration')
			const cvvEl = document.getElementById('card-cvv')
			if (numEl) numEl.innerHTML = ''
			if (expEl) expEl.innerHTML = ''
			if (cvvEl) cvvEl.innerHTML = ''

			const result = await sdkInstance.initCardPayment({
				cardNumberId: 'card-number',
				expirationId: 'card-expiration',
				securityCodeId: 'card-cvv',
				options: {
					FONT_NAME: 'system-ui, -apple-system, sans-serif',
					FONT_SIZE: '16px',
					COLOR: '#111827',
					PLACEHOLDER_COLOR: '#9ca3af',
					PLACEHOLDER_CARD_NUMBER: '0000 0000 0000 0000',
					PLACEHOLDER_EXPIRATION: 'MM / YY',
					PLACEHOLDER_SECURITY_CODE: 'CVC',
				},
			})
			submitCardRef.current = result.submit

			// Форма загружена успешно — разблокируем кнопку
			setIsPayDisabled(false)
			setPayBtnText('PAY')
		} catch (e) {
			console.error('SDK Fields Init Error', e)
		}
	}

	// ==========================================
	// ОБРАБОТКА НАЖАТИЯ "PAY"
	// ==========================================
	const handlePaymentSubmit = async () => {
		if (!submitCardRef.current) return
		setErrorMsg('')
		setIsPayDisabled(true)
		setPayBtnText('Processing...')

		try {
			await submitCardRef.current({ cardHolderName: 'Card Holder' })
		} catch (error) {
			setErrorMsg('Please fill in all card details correctly.')
			resetPayButton()
		}
	}

	const resetPayButton = () => {
		setIsPayDisabled(false)
		setPayBtnText('PAY')
	}

	return (
		<>
			<Script
				src='https://sdk.truegate.tech/sdk.js'
				strategy='afterInteractive'
			/>

			<style
				dangerouslySetInnerHTML={{
					__html: `
				.form-label {
					display: block;
					font-size: 14px;
					font-weight: 600;
					color: #374151;
					margin-bottom: 8px;
				}
				.truegate-field {
					background-color: #ffffff;
					border: 1px solid #d1d5db;
					border-radius: 8px;
					height: 48px;
					box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
					overflow: hidden; 
					position: relative;
					box-sizing: border-box;
					padding: 0 12px;
					display: flex;
					align-items: center;
				}
				.truegate-field iframe {
					border: none !important;
					margin: 0 !important;
					padding: 0 !important;
					width: 100% !important;
					height: 100% !important;
					background: transparent !important;
					display: block !important;
					outline: none !important;
				}
				.custom-input-sleek {
					width: 100%;
					height: 48px;
					border: 1px solid #d1d5db;
					border-radius: 8px;
					padding: 0 16px;
					font-size: 16px;
					color: #111827;
					box-sizing: border-box;
					outline: none;
					box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
					transition: border-color 0.2s;
				}
				.custom-input-sleek:focus {
					border-color: #007bff;
				}
				.custom-input-sleek:disabled {
					background-color: #f3f4f6;
					color: #6b7280;
				}
				.row-50-50 {
					display: flex;
					gap: 16px;
					margin-top: 16px;
					margin-bottom: 24px;
				}
				.row-50-50 .input-group {
					flex: 1;
				}
				`,
				}}
			/>

			<div className='app-container'>
				<div className='alert-card'>
					<div className='alert-title'>
						POTENTIAL IPHONE
						<br />
						<span>PROBLEMS FOUND</span>
					</div>
					<div className='alert-desc'>
						Some issues may affect cellular service, contacts, photos, and key
						device functions if they are not resolved soon.
					</div>

					<div className='alert-list-item'>
						<img src='/img/set-ic1.svg' alt='setting icon' />
						Tap the button below to begin repair through the app.
					</div>
					<div className='alert-list-item'>
						<img src='/img/set-ic2.svg' alt='setting icon' />
						Run a device checkup and address important errors.
					</div>
				</div>

				<a href='#payment-form' className='btn-white-red'>
					SECURE DEVICE NOW
				</a>

				<div className='deal-card'>
					<div className='timer-pill' id='timer'>
						{timerText}
					</div>

					<div className='deal-header'>
						<div className='deal-title'>🎉 LIMITED-TIME DEAL</div>
						<div className='deal-price-box'>
							<div className='price-new'>$4.99 / trial 3 day</div>
							<div className='price-old'>$44.99 / monthly</div>
						</div>
					</div>

					<div className='deal-check-list'>
						<div className='deal-check-item'>
							<img src='/img/galochka.svg' alt='galochka' />
							24/7 Live Device Protection
						</div>
						<div className='deal-check-item'>
							<img src='/img/galochka.svg' alt='galochka' />
							Immediate System Optimization
						</div>
						<div className='deal-check-item'>
							<img src='/img/galochka.svg' alt='galochka' />
							Advanced Threat Cleanup
						</div>
					</div>
				</div>

				<div className='payment-container' id='payment-form'>
					<h2 className='section-title' style={{ marginBottom: '24px' }}>
						ENTER YOUR PAYMENT DETAILS
					</h2>

					{/* ПОЛЕ ДЛЯ EMAIL (Шаг 1) */}
					<div className='input-group' style={{ marginBottom: '20px' }}>
						<span className='form-label' style={{ color: '#007bff' }}>
							Step 1: Enter Email to continue
						</span>
						<input
							type='email'
							id='checkout-email'
							className='custom-input-sleek'
							placeholder='you@example.com'
							style={{ borderColor: '#007bff' }}
							value={email}
							onChange={e => setEmail(e.target.value)}
							disabled={isEmailLocked}
							required
						/>
					</div>

					{/* БЛОК ПОЛЕЙ КАРТЫ */}
					<div className='relative-container'>
						<div className='input-group'>
							<span className='form-label'>Payment card number</span>
							<div id='card-number' className='truegate-field'></div>
						</div>

						<div className='row-50-50'>
							<div className='input-group'>
								<span className='form-label'>Expiration date</span>
								<div id='card-expiration' className='truegate-field'></div>
							</div>
							<div className='input-group'>
								<span className='form-label'>CVV/CVC</span>
								<div id='card-cvv' className='truegate-field'></div>
							</div>
						</div>

						{errorMsg && (
							<div
								id='card-errors'
								role='alert'
								style={{
									color: isSuccess ? '#10B981' : '#EF4444',
									marginBottom: '16px',
									fontSize: '14px',
									textAlign: 'center',
									fontWeight: '600',
								}}
							>
								{errorMsg}
							</div>
						)}

						{/* Кнопка PAY */}
						<button
							type='button'
							id='submit-button'
							className='btn-green-pay'
							disabled={isPayDisabled}
							onClick={handlePaymentSubmit}
							style={{
								opacity: isPayDisabled ? 0.6 : 1,
								transition: '0.2s ease-in-out',
								width: '100%',
								cursor: isPayDisabled ? 'not-allowed' : 'pointer',
							}}
						>
							{payBtnText === 'PAY' && (
								<img
									src='/img/paygreen.svg'
									alt='pay'
									style={{ marginRight: '8px' }}
								/>
							)}
							{payBtnText}
						</button>
					</div>
				</div>

				<div className='guarantee-section'>
					<div className='guarantee-box'>
						<div className='guarantee-header'>
							<h3 className='guarantee-title'>100% Money-Back Guarantee</h3>
						</div>
						<p className='guarantee-desc'>
							We take pride in the reliability and effectiveness — thousands of
							users worldwide trust us to protect their devices and personal
							data every day. If you&apos;ve experienced technical issues ,
							we&apos;re committed to making it right — including offering a
							full refund.
						</p>
					</div>
					<div className='disclaimer-text'>
						You will be automatically charged $4.99 for a 3-day trial. The
						subscription will then be auto-renewed after 4 days at the full
						price of $44.99. Payments are charged in USD. To learn more, visit
						our Terms of Use or Privacy Policy.
					</div>
				</div>

				<h2 className='section-title'>HERE&apos;S WHAT&apos;S INCLUDED</h2>

				<ul className='features-grid'>
					<li className='feature-card'>
						<img src='/img/specisl-ic1.svg' alt='icon' />
						<p className='feature-title'>Data Control</p>
						<p className='feature-desc'>
							Check your email for possible data leaks
						</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic2.svg' alt='icon' />
						<p className='feature-title'>Mail Protection</p>
						<p className='feature-desc'>
							Detect suspicious and phishing emails
						</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic3.svg' alt='icon' />
						<p className='feature-title'>Web Protection</p>
						<p className='feature-desc'>
							Block dangerous websites and phishing pages
						</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic4.svg' alt='icon' />
						<p className='feature-title'>SMS Protection</p>
						<p className='feature-desc'>
							Remove unwanted messages from your inbox
						</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic5.svg' alt='icon' />
						<p className='feature-title'>Ad Guard</p>
						<p className='feature-desc'>Reduce ads and online tracking</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic6.svg' alt='icon' />
						<p className='feature-title'>Phone Protection</p>
						<p className='feature-desc'>
							Help protect your device from digital threats
						</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic7.svg' alt='icon' />
						<p className='feature-title'>Battery Care</p>
						<p className='feature-desc'>Support longer battery life</p>
					</li>
					<li className='feature-card'>
						<img src='/img/specisl-ic8.svg' alt='icon' />
						<p className='feature-title'>Secure VPN</p>
						<p className='feature-desc'>
							Protect and encrypt your internet connection
						</p>
					</li>
				</ul>

				<div className='guarantee-box'>
					<h2 className='guarantee-title'>100% REFUND ASSURANCE</h2>
					<img className='guarantee-stamp' src='/img/30svg.svg' alt='shtamp' />
					<div className='guarantee-text-dark'>
						Our service is built around reliability and effective device
						protection. Users around the world rely on it every day to help
						safeguard their devices and personal information. If technical
						problems prevented you from using the app properly, we&apos;ll work
						to resolve the situation, including providing a full refund when
						appropriate.
					</div>
					<div className='guarantee-text-light'>
						You will be charged four dollars and ninety-nine cents after payment
						confirmation. The subscription will renew monthly after the one-week
						introductory offer at the full price of forty-four dollars and
						ninety-nine cents. Payments are processed in USD. To learn more,
						visit our
						<br />
						<Link href='/policy' target='_blank'>
							Privacy Policy
						</Link>{' '}
						or{' '}
						<Link href='/terms' target='_blank'>
							Terms of Use
						</Link>
					</div>
				</div>
			</div>
		</>
	)
}
