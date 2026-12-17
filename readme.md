# The joy of whitewater

## Applikation starten
- Projekte/theJoyOfWihtewater > gulp
- MAMP starten

App läuft dann unter: http://localhost:8888


## Applikation builden
gulp build

## Applikation auf die Testumgebung spielen
gulp deployToTest

## Applikation auf die produktive Umgebung spielen
gulp deployToProduction

## Infos
In den beiden Files stehen die Informationen, welche Files für den Upload geändert haben.
Wenn man das File löscht, werden alle Dateien hochgeladen. Eines für die Produktion eines für die Test Umgebung.
.deploy-cache-prod.json
.deploy-cache-test.json