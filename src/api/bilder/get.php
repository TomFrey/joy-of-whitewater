<?php
session_start();
ini_set("display_errors",true);   //Fehlermeldungen einschalten
require __DIR__ .'/../vendor/autoload.php';

$responseData = Array();


/**
 * Liefert ein Array mit allen Bildern.
 *
 * @return array
 */
function getAllImages(){
	$stmtBilder = DB::get()->prepare(
		"SELECT id FROM bild"
	);
	$stmtBilder->execute();

	$bilder = [];
	foreach($stmtBilder->fetchAll(PDO::FETCH_ASSOC) as $bild){
		$bilder[] = new Bild($bild['id']);
	}
	return $bilder;
}


/**
 * Liefert alle Bilder.
 *
 * GET: api/bilder.php
 */
	foreach(getAllImages() as $bild){
		$row = Array();
		$row['id'] = $bild->getId();
		$row['pfad'] = $bild->getPfad();
		$row['titleTag'] = $bild->getTitleTag();
		$row['altTag'] = $bild->getAltTag();
		$row['text'] = $bild->getText();
	
		array_push($responseData, $row);
	}

	header("Content-type:application/json", true, 200);
	//TODO: delete this in production
	header("Access-Control-Allow-Origin: *");
	echo  json_encode($responseData);

