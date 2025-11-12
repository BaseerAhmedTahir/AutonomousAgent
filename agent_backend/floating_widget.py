import PySimpleGUI as sg
import sys
import platform
import subprocess
import time
from threading import Thread

class FloatingWidget:
    def __init__(self):
        self.os_type = platform.system()
        self.permissions_granted = False
        self.is_running = False

        sg.theme('DarkBlue3')

        layout = [
            [sg.Text('Autonomous Agent', font=('Helvetica', 12, 'bold'))],
            [sg.Text('Status:', size=(8, 1)), sg.Text('Idle', key='-STATUS-', text_color='yellow')],
            [sg.Text('Permissions:', size=(12, 1)), sg.Text('Checking...', key='-PERMS-', text_color='orange')],
            [sg.Button('Start Agent', key='-START-', disabled=True)],
            [sg.Button('Grant Permissions', key='-GRANT-', visible=False)],
            [sg.Multiline('', size=(40, 8), key='-LOG-', disabled=True, autoscroll=True)],
            [sg.Button('Exit', size=(10, 1))]
        ]

        self.window = sg.Window(
            'Agent Widget',
            layout,
            no_titlebar=True,
            keep_on_top=True,
            grab_anywhere=True,
            alpha_channel=0.95,
            finalize=True
        )

        self.log('Agent widget initialized')
        self.check_permissions()

    def log(self, message):
        timestamp = time.strftime('%H:%M:%S')
        self.window['-LOG-'].print(f'[{timestamp}] {message}')

    def check_permissions(self):
        if self.os_type == 'Darwin':
            result = self._check_macos_permissions()
        elif self.os_type == 'Windows':
            result = self._check_windows_permissions()
        else:
            result = True

        if result:
            self.permissions_granted = True
            self.window['-PERMS-'].update('Granted', text_color='green')
            self.window['-START-'].update(disabled=False)
            self.window['-GRANT-'].update(visible=False)
            self.log('Permissions verified successfully')
        else:
            self.window['-PERMS-'].update('Required', text_color='red')
            self.window['-GRANT-'].update(visible=True)
            self.log('Permissions needed for screen access')

    def _check_macos_permissions(self):
        try:
            script = '''
            tell application "System Events"
                return "true"
            end tell
            '''
            result = subprocess.run(
                ['osascript', '-e', script],
                capture_output=True,
                text=True,
                timeout=2
            )
            return result.returncode == 0
        except Exception as e:
            self.log(f'Permission check error: {str(e)}')
            return False

    def _check_windows_permissions(self):
        try:
            import ctypes
            return ctypes.windll.shell32.IsUserAnAdmin() != 0
        except:
            return True

    def prompt_permissions(self):
        if self.os_type == 'Darwin':
            self._prompt_macos_permissions()
        elif self.os_type == 'Windows':
            self._prompt_windows_permissions()

        Thread(target=self._poll_permissions, daemon=True).start()

    def _prompt_macos_permissions(self):
        self.log('Opening System Preferences...')
        sg.popup(
            'Please grant Accessibility permissions:\n\n'
            '1. Go to System Settings > Privacy & Security > Accessibility\n'
            '2. Add Terminal or Python to the list\n'
            '3. Enable the checkbox\n\n'
            'The agent will detect when permissions are granted.',
            title='Permissions Required',
            keep_on_top=True
        )
        subprocess.run(['open', 'x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility'])

    def _prompt_windows_permissions(self):
        self.log('Administrator rights required')
        sg.popup(
            'Please run this application as Administrator:\n\n'
            '1. Close this application\n'
            '2. Right-click the script\n'
            '3. Select "Run as administrator"\n',
            title='Permissions Required',
            keep_on_top=True
        )

    def _poll_permissions(self):
        self.log('Polling for permissions...')
        for _ in range(30):
            time.sleep(2)
            if self.os_type == 'Darwin' and self._check_macos_permissions():
                self.permissions_granted = True
                self.window.write_event_value('-PERMS-GRANTED-', None)
                break

    def start_agent(self):
        self.is_running = True
        self.window['-STATUS-'].update('Running', text_color='green')
        self.window['-START-'].update('Stop Agent')
        self.log('Agent started - monitoring for tasks...')

        Thread(target=self._agent_loop, daemon=True).start()

    def stop_agent(self):
        self.is_running = False
        self.window['-STATUS-'].update('Stopped', text_color='red')
        self.window['-START-'].update('Start Agent')
        self.log('Agent stopped')

    def _agent_loop(self):
        while self.is_running:
            try:
                self.log('Checking for pending tasks...')
                time.sleep(5)
            except Exception as e:
                self.log(f'Error: {str(e)}')
                self.stop_agent()
                break

    def run(self):
        while True:
            event, values = self.window.read()

            if event in (sg.WIN_CLOSED, 'Exit'):
                break

            if event == '-START-':
                if self.is_running:
                    self.stop_agent()
                else:
                    if self.permissions_granted:
                        self.start_agent()
                    else:
                        self.log('Cannot start: permissions required')

            if event == '-GRANT-':
                self.prompt_permissions()

            if event == '-PERMS-GRANTED-':
                self.check_permissions()

        self.window.close()


if __name__ == '__main__':
    widget = FloatingWidget()
    widget.run()
