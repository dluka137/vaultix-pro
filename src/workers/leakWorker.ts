const ctx: Worker = self as any;

ctx.onmessage = async (e) => {
  const { type, payload } = e.data;

  switch (type) {
    case 'CHECK_EMAIL':
      await checkEmail(payload);
      break;
    case 'CHECK_PASSWORD':
      await checkPassword(payload);
      break;
    case 'AGGREGATE_SOURCES':
      await aggregateSources(payload);
      break;
  }
};

async function checkEmail(email: string) {
  ctx.postMessage({ type: 'CHECK_START', status: 'Checking HIBP...' });

  await new Promise(r => setTimeout(r, 500));
  
  const mockSources = [
    { name: 'HaveIBeenPwned', status: Math.random() > 0.5 ? 'found' : 'clear', count: Math.floor(Math.random() * 5) },
    { name: 'Dehashed', status: 'clear', count: 0 },
    { name: 'LeakCheck', status: Math.random() > 0.7 ? 'found' : 'clear', count: Math.floor(Math.random() * 2) },
  ];

  ctx.postMessage({ 
    type: 'CHECK_COMPLETE', 
    result: {
      email,
      sources: mockSources,
      totalBreaches: mockSources.reduce((sum, s) => sum + s.count, 0)
    }
  });
}

async function checkPassword(_password: string) {
  ctx.postMessage({ type: 'CHECK_START', status: 'Hashing password...' });
  
  await new Promise(r => setTimeout(r, 300));
  ctx.postMessage({ type: 'CHECK_START', status: 'Checking against databases...' });
  await new Promise(r => setTimeout(r, 700));

  const isCompromised = Math.random() > 0.6;
  const count = isCompromised ? Math.floor(Math.random() * 10000) + 1 : 0;

  ctx.postMessage({
    type: 'PASSWORD_CHECK_COMPLETE',
    result: {
      compromised: isCompromised,
      count,
      sources: isCompromised ? ['HIBP', 'LeakCheck'] : []
    }
  });
}

async function aggregateSources(emails: string[]) {
  ctx.postMessage({ type: 'AGGREGATE_START', status: 'Starting aggregation...' });

  const results = [];

  for (let i = 0; i < emails.length; i++) {
    ctx.postMessage({ 
      type: 'AGGREGATE_PROGRESS', 
      progress: Math.round(((i + 1) / emails.length) * 100),
      status: `Checking ${emails[i]}...`
    });

    await new Promise(r => setTimeout(r, 800));

    results.push({
      email: emails[i],
      breaches: Math.floor(Math.random() * 3),
      severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)]
    });
  }

  ctx.postMessage({
    type: 'AGGREGATE_COMPLETE',
    result: results
  });
}

export {};
