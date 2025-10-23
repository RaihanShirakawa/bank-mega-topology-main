'use client';

import { useEffect } from 'react';

export default function WatsonChat() {
  useEffect(() => {
    if (document.getElementById('wxo-loader-script')) return;

    // Watson Orchestrate Web Chat Configuration
    (window as any).wxOConfiguration = {
      orchestrationID: "20250822-1032-3884-906c-d7273e8b8b10_20250828-0406-4861-30ab-117921ef57e3",
          hostURL: "https://eu-central-1.dl.watson-orchestrate.ibm.com",
          rootElementID: "root",
          showLauncher: true,
          chatOptions: {
            agentId: "559ffae1-e54b-4c33-bd1a-3f29a92a6470",
            agentEnvironmentId: "a8764a1c-25b7-4419-90fb-3d0812b0f87e"
      },
      style: {
        launcherPosition: {
          bottom: "15px",
          right: "15px",
        },
        headerColor: '#FFC20E',
        userMessageBackgroundColor: '#FFC20E',
        primaryColor: '#FFC20E',
      }
    };

    const script = document.createElement('script');
    script.id = 'wxo-loader-script';
    script.src = `${(window as any).wxOConfiguration.hostURL}/wxochat/wxoLoader.js?embed=true`;
    script.async = true;

    script.addEventListener("load", () => {
      (window as any).wxoLoader?.init();
    });

    document.head.appendChild(script);
  }, []);

  return (
    <div id="wxo-chat-container" />
  );
}
