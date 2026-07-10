import Link from 'next/link'

export default function Home() {
	return (
		<>
			<div className='top-marquee-container'>
				<div className='marquee-text'>
					100% Private & Secure. ⚠️ ATTENTION: Your iPhone data is in danger! •
					Install to fix issues now.
				</div>
			</div>

			{/* 
        ИСКРАВЛЕНИЕ: Главный контейнер теперь flex с gap="40px". 
        Это автоматически создаст идеальные отступы между ВСЕМИ основными блоками,
        и кнопки больше не будут слипаться с заголовками или футером.
      */}
			<div
				className='app-container'
				style={{
					display: 'flex',
					flexDirection: 'column',
					gap: '40px',
					padding: '24px 16px 64px',
				}}
			>
				<div className='threat-box'>
					<video className='threat-video-bg' autoPlay loop muted playsInline>
						<source src='/img/vidos.mp4' type='video/mp4' />
					</video>

					<div className='threat-scan-badge'>
						<img src='/img/shield.svg' alt='shield' />
						Security scan result
					</div>

					<h1 className='main-title'>Threats detected</h1>

					<img className='img-main' src='/img/warning.svg' alt='warning' />

					<div className='threat-score'>
						<h2 className='score-number'>88</h2>
					</div>

					<p className='threat-risk-badge'>Your device may be at risk</p>

					<Link href='/scan' className='threat-btn'>
						Delete all threats
					</Link>
				</div>

				<div className='warning-card'>
					<div className='apple-icon'>
						<img src='/img/apple-icon.svg' alt='apple' />
					</div>
					<h2 className='warning-text'>
						YOUR CONNECTION IS NOT PROTECTED — <span>SPAMMERS MAY</span>{' '}
						INTERCEPT YOUR DATA.
					</h2>
				</div>

				<div
					className='trust-badge'
					style={{ display: 'flex', justifyContent: 'center' }}
				>
					<img src='/img/trusted.svg' alt='trusted' />
				</div>

				{/* Кнопки обернуты в div для гарантии центрирования и защиты отступов */}
				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<Link href='/scan' className='btn-blue'>
						SCAN YOUR DEVICE
					</Link>
				</div>

				{/* Группируем заголовок и карточки, задаем им внутренний отступ 24px */}
				<div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
					<h2 className='section-title' style={{ margin: 0 }}>
						WHY CHOOSE US?
					</h2>

					<ul className='features-grid'>
						<li className='feature-card'>
							<img src='/img/ic-1.svg' alt='icon' />
							<p className='feature-title'>Identity Protection</p>
							<p className='feature-desc'>
								Track your email for possible data exposure
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-2.svg' alt='icon' />
							<p className='feature-title'>Email Defense</p>
							<p className='feature-desc'>
								Identify suspicious messages and phishing attempts
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-3.svg' alt='icon' />
							<p className='feature-title'>Safe Browsing</p>
							<p className='feature-desc'>
								Prevent access to dangerous and fraudulent websites
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-4.svg' alt='icon' />
							<p className='feature-title'>Message Cleaner</p>
							<p className='feature-desc'>
								Filter unwanted and risky SMS messages
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-5.svg' alt='icon' />
							<p className='feature-title'>Ad Protection</p>
							<p className='feature-desc'>
								Remove intrusive ads and hidden trackers
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-6.svg' alt='icon' />
							<p className='feature-title'>Device Protection</p>
							<p className='feature-desc'>
								Keep your device protected against digital threats
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-7.svg' alt='icon' />
							<p className='feature-title'>Battery Care</p>
							<p className='feature-desc'>
								Help extend your battery&apos;s service life
							</p>
						</li>
						<li className='feature-card'>
							<img src='/img/ic-8.svg' alt='icon' />
							<p className='feature-title'>Private VPN</p>
							<p className='feature-desc'>
								Protect your connection with encrypted browsing
							</p>
						</li>
					</ul>
				</div>

				<div className='reviews-container'>
					<div className='review-card'>
						<div className='reviewer-avatar'>
							<img src='/img/avatar3.svg' alt='avatar' />
						</div>
						<div className='stars'>
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starbig.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
						</div>
						<p className='review-text'>
							At last, a security app I can genuinely trust. It keeps my private
							information protected and runs quietly in the background without
							slowing down my phone. Highly recommended!
						</p>
						<p className='reviewer-name'>Michael T., United States</p>
					</div>

					<div className='review-card'>
						<div className='reviewer-avatar'>
							<img src='/img/avatar2.svg' alt='avatar' />
						</div>
						<div className='stars'>
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starbig.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
						</div>
						<p className='review-text'>
							Finally found a protection app that feels dependable. It helps
							guard my personal data and works smoothly without hurting my
							phone’s performance. I’d definitely recommend it.
						</p>
						<p className='reviewer-name'>James K., United States</p>
					</div>

					<div className='review-card'>
						<div className='reviewer-avatar'>
							<img src='/img/avatar1.svg' alt='avatar' />
						</div>
						<div className='stars'>
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starbig.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
							<img src='/img/starsmall.svg' alt='star' />
						</div>
						<p className='review-text'>
							At last, a protection app I can rely on. It helps secure my
							personal data and runs smoothly without affecting my phone’s
							performance. Definitely recommended!
						</p>
						<p className='reviewer-name'>Daniel R., United States</p>
					</div>
				</div>

				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<Link href='/scan' className='btn-blue'>
						CHECK DATA
					</Link>
				</div>

				{/* ИСПРАВЛЕНИЕ: Секция с шагами (как на вашем скриншоте) */}
				{/* Заголовок и карточки раздвинуты с помощью gap: 24px */}
				<div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
					<h2 className='section-title' style={{ margin: 0 }}>
						HOW IT WORKS:
						<br />
						EASY & PROTECTED
					</h2>

					<ul
						className='how-it-works-list'
						style={{
							display: 'flex',
							flexDirection: 'column',
							gap: '20px',
							padding: 0,
							margin: 0,
						}}
					>
						<li className='step-card'>
							<img src='/img/scan1.svg' alt='scan' />
							<p className='step-title'>Launch the App</p>
							<p className='step-desc'>
								Allow the app to check your security while keeping your privacy
								under your control.
							</p>
						</li>
						<li className='step-card'>
							<img src='/img/scan2.svg' alt='scan' />
							<p className='step-title'>Analyze & Learn</p>
							<p className='step-desc'>
								Receive clear safety insights and tailored recommendations for
								better protection.
							</p>
						</li>
						<li className='step-card'>
							<img src='/img/scan3.svg' alt='scan' />
							<p className='step-title'>Protect Yourself</p>
							<p className='step-desc'>
								Resolve potential issues quickly and use your device with
								greater confidence.
							</p>
						</li>
					</ul>
				</div>

				<div style={{ display: 'flex', justifyContent: 'center' }}>
					<Link href='/scan' className='btn-blue'>
						SCAN YOUR DATA
					</Link>
				</div>

				{/* ИСПРАВЛЕНИЕ: Выравнивание футера. Текст 100% Private & Secure больше не наезжает на кнопку */}
				<div
					className='footer-secure'
					style={{
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						gap: '8px',
					}}
				>
					<img src='/img/safetygreen.svg' alt='safety' /> 100% Private & Secure
				</div>
			</div>
		</>
	)
}
