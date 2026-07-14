# @scrypted/YoloPIRDetector

## Usage

This plugin was vibe coded with ChatGPT. I did it for fun and learning.

Once the plugin in loaded into Scrypted and configure. You can send
a POST request to your to the plugin (see below).
It take a snapshot and sends it to your yolo-server, reviews it, and sends a pushover notification.

Typical usage:
You have an external sensor that triggers send the POST request, then sends you a notification based
on what it sees in the photo.

This plugin uses the yolov8s.pt model.

## How to install in to scrypted
 * Copy plugin folder to your computer
 * Use the yolo.yml file to start a docker yolo container 
 * Copy the yolo folder into your docker yolo folder
 * npm run build
 * npm run scrypted-deploy <ipaddress>
 * 
 * 


# Scrypted YOLO PIR Plugin

Triggers YOLO AI object detection from PIR/motion events.

Features:
- Uses local YOLO inference
- No cloud AI subscription
- Supports:
  - Person
  - Vehicle
  - Animal
  - Unknown object
- Pushover notifications
- Configurable sounds/priorities

Requirements:
- Scrypted
- YOLO server container
- Python Ultralytics YOLO


## npm commands

 * npm run build
 * npm run scrypted-deploy <ipaddress>
 * curl -X POST http://<ipaddress:8099>/<Camera Name in Scripted>

## scrypted distribution via npm
 1. Ensure package.json is set up properly for publishing on npm.
 2. npm publish

## Visual Studio Code configuration

* If using a remote server, edit [.vscode/settings.json](blob/master/.vscode/settings.json) to specify the IP Address of the Scrypted server.
* Launch Scrypted Debugger from the launch menu.
