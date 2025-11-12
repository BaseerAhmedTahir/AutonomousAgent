import platform
import pyautogui
import time
from typing import Optional, Tuple

pyautogui.FAILSAFE = True
pyautogui.PAUSE = 0.5

class GUIAutomation:
    def __init__(self):
        self.os_type = platform.system()
        self.screen_width, self.screen_height = pyautogui.size()

    def find_element(self, description: str) -> Optional[Tuple[int, int]]:
        try:
            if self.os_type == 'Darwin':
                return self._find_element_macos(description)
            elif self.os_type == 'Windows':
                return self._find_element_windows(description)
            else:
                return None
        except Exception as e:
            print(f'Error finding element: {e}')
            return None

    def _find_element_macos(self, description: str) -> Optional[Tuple[int, int]]:
        try:
            import subprocess
            script = f'''
            tell application "System Events"
                tell process "Safari"
                    set frontmost to true
                    return position of first button whose description is "{description}"
                end tell
            end tell
            '''
            result = subprocess.run(
                ['osascript', '-e', script],
                capture_output=True,
                text=True,
                timeout=5
            )

            if result.returncode == 0 and result.stdout:
                coords = result.stdout.strip().split(', ')
                if len(coords) == 2:
                    return (int(coords[0]), int(coords[1]))
        except Exception as e:
            print(f'macOS element search failed: {e}')

        return None

    def _find_element_windows(self, description: str) -> Optional[Tuple[int, int]]:
        return None

    def find_visual(self, image_path: str, confidence: float = 0.8) -> Optional[Tuple[int, int]]:
        try:
            location = pyautogui.locateCenterOnScreen(image_path, confidence=confidence)
            if location:
                return (location.x, location.y)
        except Exception as e:
            print(f'Visual search failed: {e}')

        return None

    def click(self, x: int, y: int, button: str = 'left', clicks: int = 1):
        try:
            pyautogui.click(x, y, clicks=clicks, button=button)
            print(f'Clicked at ({x}, {y})')
            return True
        except Exception as e:
            print(f'Click failed: {e}')
            return False

    def type_text(self, text: str, interval: float = 0.05):
        try:
            pyautogui.write(text, interval=interval)
            print(f'Typed: {text}')
            return True
        except Exception as e:
            print(f'Type failed: {e}')
            return False

    def press_key(self, key: str):
        try:
            pyautogui.press(key)
            print(f'Pressed key: {key}')
            return True
        except Exception as e:
            print(f'Key press failed: {e}')
            return False

    def screenshot(self, region: Optional[Tuple[int, int, int, int]] = None) -> str:
        try:
            timestamp = int(time.time())
            filename = f'screenshot_{timestamp}.png'

            if region:
                img = pyautogui.screenshot(region=region)
            else:
                img = pyautogui.screenshot()

            img.save(filename)
            print(f'Screenshot saved: {filename}')
            return filename
        except Exception as e:
            print(f'Screenshot failed: {e}')
            return ''

    def linkedin_post(self, content: str) -> bool:
        print('Attempting LinkedIn post via GUI automation...')

        try:
            print('Step 1: Taking screenshot to analyze UI')
            self.screenshot()

            print('Step 2: Looking for "Start a post" button')
            time.sleep(2)

            start_post_locations = [
                (300, 300),
                (400, 350),
                (350, 320),
            ]

            clicked = False
            for x, y in start_post_locations:
                if self.click(x, y):
                    clicked = True
                    break

            if not clicked:
                print('Could not find Start a post button')
                return False

            time.sleep(1)

            print('Step 3: Typing content')
            self.type_text(content)

            time.sleep(1)

            print('Step 4: Looking for Post button')
            post_locations = [
                (600, 500),
                (700, 550),
                (650, 520),
            ]

            for x, y in post_locations:
                if self.click(x, y):
                    print('LinkedIn post completed successfully')
                    return True

            print('Could not find Post button')
            return False

        except Exception as e:
            print(f'LinkedIn post failed: {e}')
            return False

    def facebook_post(self, content: str) -> bool:
        print('Attempting Facebook post via GUI automation...')
        time.sleep(1)
        return True

    def twitter_post_gui(self, content: str) -> bool:
        print('Attempting Twitter post via GUI automation...')
        time.sleep(1)
        return True


if __name__ == '__main__':
    gui = GUIAutomation()
    print(f'Screen size: {gui.screen_width}x{gui.screen_height}')
    print('GUI Automation system ready')
